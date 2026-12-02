import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  deleteDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth, ADMIN_CLOUD_EMAIL, OperationType, handleFirestoreError } from '../firebase';
import { Story } from '../types';
import { STORIES, resolveStoryCover } from '../data/stories';

const BUILT_IN_IDS = new Set(STORIES.map((s) => s.id));
const ALLOWED_CATEGORIES = new Set([
  'Romance',
  'Coming of Age',
  'Friendship',
  'School Life',
  'Slice of Life',
  'Drama',
  'Mystery',
  'Fantasy',
]);

const clampStr = (val: unknown, maxLen: number): string => {
  if (typeof val !== 'string') return '';
  return val.length > maxLen ? val.slice(0, maxLen) : val;
};

const sanitizeCoverForFirestore = (story: Story): string => {
  const cover = story.coverImage || '';
  if (BUILT_IN_IDS.has(story.id) && !cover.startsWith('data:image') && !cover.startsWith('http')) {
    return `builtin:${story.id}`;
  }
  const builtIn = STORIES.find((b) => b.id === story.id);
  if (builtIn && cover === builtIn.coverImage) {
    return `builtin:${story.id}`;
  }
  return clampStr(cover, 350000);
};

const stripUndefined = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      result[k] = v;
    }
  }
  return result;
};

const sanitizeChapters = (chapters: Story['chapters']) => {
  if (!Array.isArray(chapters)) return [];
  return chapters.slice(0, 200).map((ch, idx) =>
    stripUndefined({
      id: ch.id ? clampStr(ch.id, 128) : undefined,
      bookId: ch.bookId ? clampStr(ch.bookId, 128) : undefined,
      number: typeof ch.number === 'number' ? ch.number : idx + 1,
      chapterNumber: typeof ch.chapterNumber === 'number' ? ch.chapterNumber : undefined,
      title: clampStr(ch.title || `Chapter ${idx + 1}`, 240),
      titleId: ch.titleId ? clampStr(ch.titleId, 240) : undefined,
      readTime: clampStr(ch.readTime || '8 min', 64),
      content: ch.content ? clampStr(ch.content, 40000) : undefined,
      paragraphs: Array.isArray(ch.paragraphs)
        ? ch.paragraphs.map((p) => clampStr(String(p), 10000))
        : [],
      paragraphsId: Array.isArray(ch.paragraphsId)
        ? ch.paragraphsId.map((p) => clampStr(String(p), 10000))
        : undefined,
      status: ch.status === 'draft' || ch.status === 'published' ? ch.status : 'published',
      reviewStatus: ch.reviewStatus,
      reviewNote: ch.reviewNote ? clampStr(ch.reviewNote, 1000) : undefined,
      createdAt: ch.createdAt ? clampStr(ch.createdAt, 64) : undefined,
      updatedAt: ch.updatedAt ? clampStr(ch.updatedAt, 64) : undefined,
    })
  );
};

const sanitizeReviews = (reviews: Story['reviews']) => {
  if (!Array.isArray(reviews)) return [];
  return reviews.slice(0, 500).map((r) =>
    stripUndefined({
      id: clampStr(r.id || `rev-${Date.now()}`, 128),
      userId: r.userId ? clampStr(r.userId, 128) : undefined,
      bookId: r.bookId ? clampStr(r.bookId, 128) : undefined,
      userName: clampStr(r.userName || 'Reader', 120),
      userHandle: clampStr(r.userHandle || '@reader', 120),
      avatar: r.avatar ? clampStr(r.avatar, 500) : undefined,
      rating: typeof r.rating === 'number' ? r.rating : 5,
      date: clampStr(r.date || 'Just now', 64),
      content: clampStr(r.content || '', 2000),
      chapterReferenced: r.chapterReferenced ? clampStr(r.chapterReferenced, 240) : undefined,
      likes: typeof r.likes === 'number' ? r.likes : 0,
      createdAt: r.createdAt ? clampStr(r.createdAt, 64) : undefined,
      updatedAt: r.updatedAt ? clampStr(r.updatedAt, 64) : undefined,
    })
  );
};

const docToStory = (data: Record<string, any>): Story => {
  const id = String(data.id || '');
  return {
    id,
    title: String(data.title || ''),
    titleId: data.titleId,
    subtitle: data.subtitle,
    author: String(data.author || ''),
    authorId: String(data.authorId || ''),
    authorBio: String(data.authorBio || ''),
    genre: String(data.genre || data.primaryCategory || 'Romance'),
    secondaryGenre: data.secondaryGenre,
    tags: Array.isArray(data.tags) ? data.tags : undefined,
    primaryCategory: data.primaryCategory || 'Romance',
    moods: Array.isArray(data.moods) ? data.moods : ['Romantic'],
    description: String(data.description || ''),
    descriptionId: data.descriptionId,
    coverImage: resolveStoryCover(String(data.coverImage || ''), id),
    spineColor: data.spineColor,
    accentColor: data.accentColor,
    readTime: String(data.readTime || `${(data.chapters || []).length} Bab`),
    publishedYear: String(data.publishedYear || '2026'),
    status: data.status || 'published',
    reviewNote: data.reviewNote,
    featured: Boolean(data.featured),
    trending: Boolean(data.trending),
    editorsPick: Boolean(data.editorsPick),
    sweetAndSlow: Boolean(data.sweetAndSlow),
    schoolDays: Boolean(data.schoolDays),
    lateNight: Boolean(data.lateNight),
    rating: typeof data.rating === 'number' ? data.rating : 5.0,
    ratingCount: typeof data.ratingCount === 'number' ? data.ratingCount : 0,
    featuredQuote: String(data.featuredQuote || ''),
    featuredQuoteId: data.featuredQuoteId,
    publishedAt: data.publishedAt,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    chapters: Array.isArray(data.chapters) ? data.chapters : [],
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
  };
};

export const isFirebaseAdminUser = (): boolean => {
  const user = auth.currentUser;
  return Boolean(user && user.emailVerified && user.email === ADMIN_CLOUD_EMAIL);
};

export function subscribePublishedStories(
  onData: (stories: Story[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'stories';
  const q = query(collection(db, path), where('status', '==', 'published'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => docToStory({ ...d.data(), id: d.id }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

export function subscribeAdminStories(
  onData: (stories: Story[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'stories';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const list = snapshot.docs.map((d) => docToStory({ ...d.data(), id: d.id }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged
      }
    }
  );
}

export function subscribeWriterStories(
  uid: string,
  onData: (stories: Story[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'stories';
  const q = query(collection(db, path), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => docToStory({ ...d.data(), id: d.id }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged
      }
    }
  );
}

export function subscribeDeletedStoryIds(
  onData: (deletedIds: Set<string>) => void
): () => void {
  const path = 'deleted_stories';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const ids = new Set<string>(snapshot.docs.map((d) => d.id));
      onData(ids);
    },
    (error) => {
      console.warn('Firestore deleted_stories listener warning:', error);
    }
  );
}

export async function saveStoryToFirestore(story: Story): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return false;
  }

  const safeId = story.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const docPath = `stories/${safeId}`;
  const docRef = doc(db, 'stories', safeId);

  let existingData: Record<string, any> | null = null;
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      existingData = snap.data();
    }
  } catch {
    // Doc may not exist yet or user may not have read access; proceed to write
  }

  const payload = stripUndefined({
    id: safeId,
    title: clampStr(story.title || 'Untitled', 200),
    titleId: story.titleId ? clampStr(story.titleId, 200) : undefined,
    subtitle: story.subtitle ? clampStr(story.subtitle, 200) : undefined,
    author: clampStr(story.author || user.displayName || 'Author', 120),
    authorId: clampStr(story.authorId || user.uid, 128),
    authorBio: story.authorBio ? clampStr(story.authorBio, 1000) : undefined,
    ownerUid: existingData?.ownerUid || user.uid,
    genre: story.genre ? clampStr(story.genre, 120) : undefined,
    primaryCategory: ALLOWED_CATEGORIES.has(story.primaryCategory) ? story.primaryCategory : 'Romance',
    secondaryGenre: story.secondaryGenre ? clampStr(story.secondaryGenre, 100) : undefined,
    tags: Array.isArray(story.tags) ? story.tags.slice(0, 15).map((t) => clampStr(String(t), 40)) : undefined,
    moods: Array.isArray(story.moods) ? story.moods.slice(0, 10).map((m) => clampStr(String(m), 40)) : ['Romantic'],
    description: clampStr(story.description || '', 3000),
    descriptionId: story.descriptionId ? clampStr(story.descriptionId, 3000) : undefined,
    coverImage: sanitizeCoverForFirestore(story),
    spineColor: story.spineColor ? clampStr(story.spineColor, 32) : undefined,
    accentColor: story.accentColor ? clampStr(story.accentColor, 32) : undefined,
    readTime: story.readTime ? clampStr(story.readTime, 64) : undefined,
    publishedYear: story.publishedYear ? clampStr(story.publishedYear, 16) : undefined,
    status: story.status || 'published',
    reviewNote: story.reviewNote ? clampStr(story.reviewNote, 1000) : undefined,
    featured: Boolean(story.featured),
    trending: Boolean(story.trending),
    editorsPick: Boolean(story.editorsPick),
    sweetAndSlow: Boolean(story.sweetAndSlow),
    schoolDays: Boolean(story.schoolDays),
    lateNight: Boolean(story.lateNight),
    rating: typeof story.rating === 'number' ? story.rating : 5.0,
    ratingCount: typeof story.ratingCount === 'number' ? story.ratingCount : 0,
    featuredQuote: story.featuredQuote ? clampStr(story.featuredQuote, 1000) : undefined,
    featuredQuoteId: story.featuredQuoteId ? clampStr(story.featuredQuoteId, 1000) : undefined,
    publishedAt: story.publishedAt ? clampStr(story.publishedAt, 64) : undefined,
    createdAt: story.createdAt ? clampStr(story.createdAt, 64) : undefined,
    updatedAt: story.updatedAt ? clampStr(story.updatedAt, 64) : undefined,
    chapters: sanitizeChapters(story.chapters),
    reviews: sanitizeReviews(story.reviews),
    createdAtServer: existingData?.createdAtServer || serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });

  try {
    await setDoc(docRef, payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, existingData ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }
}

export async function deleteStoryFromFirestore(storyId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return false;
  }

  const safeId = storyId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const docPath = `stories/${safeId}`;
  try {
    await deleteDoc(doc(db, 'stories', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }

  if (BUILT_IN_IDS.has(safeId) && isFirebaseAdminUser()) {
    const markerPath = `deleted_stories/${safeId}`;
    try {
      await setDoc(doc(db, 'deleted_stories', safeId), {
        storyId: safeId,
        deletedByUid: user.uid,
        deletedAtServer: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, markerPath);
    }
  }

  return true;
}

export async function syncStoriesToFirestore(
  localStories: Story[],
  deletedIds: Set<string>,
  onlyAuthorId?: string
): Promise<{ uploaded: number }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return { uploaded: 0 };
  }

  const isAdmin = isFirebaseAdminUser();
  let existingRemoteIds = new Set<string>();

  try {
    if (isAdmin) {
      const snap = await getDocs(collection(db, 'stories'));
      existingRemoteIds = new Set(snap.docs.map((d) => d.id));
    } else {
      const snap = await getDocs(
        query(collection(db, 'stories'), where('ownerUid', '==', user.uid))
      );
      existingRemoteIds = new Set(snap.docs.map((d) => d.id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'stories');
  }

  let uploaded = 0;
  for (const story of localStories) {
    const safeId = story.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (deletedIds.has(story.id) || deletedIds.has(safeId)) continue;
    if (existingRemoteIds.has(story.id) || existingRemoteIds.has(safeId)) continue;
    if (!isAdmin && onlyAuthorId && story.authorId !== onlyAuthorId) continue;
    if (!isAdmin && BUILT_IN_IDS.has(story.id)) continue;

    await saveStoryToFirestore(story);
    uploaded += 1;
  }

  return { uploaded };
}
