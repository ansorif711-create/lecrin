/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ViewMode,
  Story,
  ReadingProgress,
  Bookmark,
  Highlight,
  PrivateNote,
  Author,
  NotificationItem,
  ReadingStreak,
  ReadingGoal,
  Review,
  User,
} from './types';
import { STORIES, AUTHORS, resolveStoryCover } from './data/stories';
import { useAuth } from './context/AuthContext';
import { auth, ADMIN_CLOUD_EMAIL, signInCloudWithGoogle, formatFirebaseCloudError } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  subscribePublishedStories,
  subscribeAdminStories,
  subscribeWriterStories,
  subscribeDeletedStoryIds,
  subscribeAdminPlatformUsers,
  subscribeAdminPlatformActivities,
  saveStoryToFirestore,
  deleteStoryFromFirestore,
  syncStoriesToFirestore,
  syncAdminDirectoryToFirestore,
  isFirebaseAdminUser,
} from './services/storySyncService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StoryShelf } from './components/StoryShelf';
import { MoodSelector } from './components/MoodSelector';
import { DiscoverPage } from './pages/DiscoverPage';
import { GenrePage } from './pages/GenrePage';
import { LibraryPage } from './pages/LibraryPage';
import { CommunityPage } from './pages/CommunityPage';
import { ReaderPage } from './pages/ReaderPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { WriterDashboard } from './pages/WriterDashboard';
import { AuthPage } from './pages/AuthPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SearchModal } from './components/SearchModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AuthorModal } from './components/AuthorModal';
import { AuthModal } from './components/AuthModal';
import { AuthPromptModal } from './components/AuthPromptModal';
import { NotificationsModal } from './components/NotificationsModal';
import { ContinueReadingBanner } from './components/ContinueReadingBanner';
import { RecentlyViewedSection } from './components/RecentlyViewedSection';
import { Footer } from './components/Footer';

export default function App() {
  const {
    currentUser,
    allUsers,
    activities,
    switchUser,
    register,
    logout,
    addActivity,
    mergeRemoteUsers,
    mergeRemoteActivities,
  } = useAuth();
  const [currentView, setCurrentView] = useState<ViewMode>('home');

  // Language State (Defaults to 'id' as requested, saved to localStorage)
  const [language, setLanguage] = useState<'en' | 'id'>(() => {
    try {
      const stored = localStorage.getItem('lecrin_reader_lang');
      if (stored === 'en' || stored === 'id') return stored;
    } catch (e) {}
    return 'id';
  });

  const handleToggleLanguage = (lang: 'en' | 'id') => {
    setLanguage(lang);
    try {
      localStorage.setItem('lecrin_reader_lang', lang);
    } catch (e) {}
  };

  // Stories Catalog State (Persistent in localStorage to preserve published books)
  const [stories, setStories] = useState<Story[]>(() => {
    const normalizeCreatorStories = (list: Story[]): Story[] => {
      const creatorMap: Array<{ match: string[]; authorId: string; authorName: string }> = [
        { match: ['clemence-roy', 'clémence roy', 'clemence roy'], authorId: 'clemence-roy', authorName: 'Clémence Roy' },
        { match: ['julian-vance', 'julian vance'], authorId: 'julian-vance', authorName: 'Julian Vance' },
        { match: ['sophie-marchand', 'sophie marchand'], authorId: 'sophie-marchand', authorName: 'Sophie Marchand' },
        { match: ['kenji-sato', 'kenji sato'], authorId: 'kenji-sato', authorName: 'Kenji Sato' },
        { match: ['camille-laurent', 'camille laurent'], authorId: 'camille-laurent', authorName: 'Camille Laurent' },
        { match: ['maya-lin', 'maya lin'], authorId: 'maya-lin', authorName: 'Maya Lin' },
      ];

      return list.map((rawStory) => {
        const resolvedCover = resolveStoryCover(rawStory.coverImage, rawStory.id);
        const s = resolvedCover !== rawStory.coverImage ? { ...rawStory, coverImage: resolvedCover } : rawStory;
        const idLow = (s.id || '').toLowerCase();
        const titleLow = (s.title || '').toLowerCase();
        const titleIdLow = (s.titleId || '').toLowerCase();
        const authorLow = (s.author || '').trim().toLowerCase();
        const authorIdLow = (s.authorId || '').trim().toLowerCase();

        if (
          idLow.includes('euphamia') ||
          titleLow.includes('euphamia') ||
          titleIdLow.includes('euphamia') ||
          authorLow.includes('euphamia') ||
          authorIdLow.includes('euphamia') ||
          authorIdLow === 'editorial-administrator'
        ) {
          return {
            ...s,
            authorId: 'euphamia',
            author:
              s.author && s.author !== 'Editorial Administrator'
                ? s.author
                : 'Euphamia',
          };
        }

        const matchedCreator = creatorMap.find(
          (c) => c.match.includes(authorIdLow) || c.match.includes(authorLow)
        );
        if (matchedCreator && s.authorId !== matchedCreator.authorId) {
          return {
            ...s,
            authorId: matchedCreator.authorId,
            author: s.author || matchedCreator.authorName,
          };
        }

        return s;
      });
    };

    try {
      const stored = localStorage.getItem('lecrin_published_stories');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          let deletedIds = new Set<string>();
          try {
            const deletedRaw = localStorage.getItem('lecrin_deleted_story_ids');
            if (deletedRaw) {
              const deletedArr = JSON.parse(deletedRaw);
              if (Array.isArray(deletedArr)) deletedIds = new Set(deletedArr);
            }
          } catch (e) {}

          const existingIds = new Set(parsed.map((item: Story) => item.id));
          const missingBuiltIn = STORIES.filter(
            (builtIn) => !existingIds.has(builtIn.id) && !deletedIds.has(builtIn.id)
          );
          const merged = [...parsed, ...missingBuiltIn];
          const normalized = normalizeCreatorStories(merged);
          try {
            localStorage.setItem('lecrin_published_stories', JSON.stringify(normalized));
          } catch (e) {}
          return normalized;
        }
      }
    } catch (e) {}
    return STORIES;
  });

  // Cloud Firestore Sync State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(() => auth.currentUser);
  const [remoteDeletedIds, setRemoteDeletedIds] = useState<Set<string>>(() => new Set());
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  const mergeWithBuiltInAndCache = React.useCallback(
    (remoteList: Story[], deletedFromCloud: Set<string>) => {
      let localDeletedIds = new Set<string>(deletedFromCloud);
      try {
        const deletedRaw = localStorage.getItem('lecrin_deleted_story_ids');
        if (deletedRaw) {
          const parsedDel = JSON.parse(deletedRaw);
          if (Array.isArray(parsedDel)) {
            parsedDel.forEach((id: string) => localDeletedIds.add(id));
          }
        }
      } catch (e) {}

      setStories((prevLocal) => {
        const remoteMap = new Map<string, Story>();
        remoteList.forEach((r) => {
          remoteMap.set(r.id, { ...r, coverImage: resolveStoryCover(r.coverImage, r.id) });
        });

        const mergedList: Story[] = [];
        const seenIds = new Set<string>();

        // 1. Add all Firestore stories first (newest cloud truth)
        remoteMap.forEach((r, id) => {
          if (!localDeletedIds.has(id)) {
            mergedList.push(r);
            seenIds.add(id);
          }
        });

        // 2. Keep any local-only stories not deleted and not yet pushed to Firestore
        prevLocal.forEach((loc) => {
          if (!seenIds.has(loc.id) && !localDeletedIds.has(loc.id)) {
            mergedList.push({
              ...loc,
              coverImage: resolveStoryCover(loc.coverImage, loc.id),
            });
            seenIds.add(loc.id);
          }
        });

        // 3. Ensure built-in stories are included unless explicitly deleted
        STORIES.forEach((builtIn) => {
          if (!seenIds.has(builtIn.id) && !localDeletedIds.has(builtIn.id)) {
            mergedList.push(builtIn);
            seenIds.add(builtIn.id);
          }
        });

        try {
          localStorage.setItem('lecrin_published_stories', JSON.stringify(mergedList));
        } catch (e) {}
        return mergedList;
      });
    },
    []
  );

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    let latestPublicStories: Story[] = [];
    let latestWriterStories: Story[] = [];
    let latestDeletedIds = new Set<string>();

    const emitMergedRemote = () => {
      const byId = new Map<string, Story>();
      latestPublicStories.forEach((s) => byId.set(s.id, s));
      latestWriterStories.forEach((s) => byId.set(s.id, s));
      mergeWithBuiltInAndCache(Array.from(byId.values()), latestDeletedIds);
    };

    const unsubDeleted = subscribeDeletedStoryIds((delIds) => {
      latestDeletedIds = delIds;
      setRemoteDeletedIds(delIds);
      if (latestPublicStories.length > 0 || latestWriterStories.length > 0 || delIds.size > 0) {
        emitMergedRemote();
      }
    });

    const handleListenerError = (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err || '');
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'permission-denied' || msg.includes('PERMISSION_DENIED') || msg.includes('Missing or insufficient permissions')) {
        setCloudStatus({
          type: 'error',
          text: formatFirebaseCloudError(err, language === 'id'),
        });
      }
    };

    const isCloudAdmin = Boolean(firebaseUser && isFirebaseAdminUser());
    const unsubStories = isCloudAdmin
      ? subscribeAdminStories(
          (list) => {
            latestPublicStories = list;
            emitMergedRemote();
          },
          handleListenerError
        )
      : subscribePublishedStories(
          (pubList) => {
            latestPublicStories = pubList;
            emitMergedRemote();
          },
          handleListenerError
        );

    let unsubWriterOwn: (() => void) | undefined;
    if (!isCloudAdmin && firebaseUser && firebaseUser.emailVerified && currentUser?.role === 'writer') {
      unsubWriterOwn = subscribeWriterStories(
        firebaseUser.uid,
        (ownList) => {
          latestWriterStories = ownList;
          emitMergedRemote();
        },
        handleListenerError
      );
    }

    let unsubAdminUsers: (() => void) | undefined;
    let unsubAdminActivities: (() => void) | undefined;
    if (isCloudAdmin) {
      unsubAdminUsers = subscribeAdminPlatformUsers((remoteUsers) => {
        mergeRemoteUsers(remoteUsers);
      });
      unsubAdminActivities = subscribeAdminPlatformActivities((remoteActs) => {
        mergeRemoteActivities(remoteActs);
      });
    }

    return () => {
      unsubDeleted();
      unsubStories();
      if (unsubWriterOwn) unsubWriterOwn();
      if (unsubAdminUsers) unsubAdminUsers();
      if (unsubAdminActivities) unsubAdminActivities();
    };
  }, [firebaseUser, currentUser?.role, mergeWithBuiltInAndCache, mergeRemoteUsers, mergeRemoteActivities]);

  const handleManualCloudSync = React.useCallback(async () => {
    const isIndo = language === 'id';
    if (!auth.currentUser || !auth.currentUser.emailVerified) {
      setCloudStatus({
        type: 'warning',
        text: isIndo
          ? 'Sesi Cloud belum aktif. Klik "Hubungkan Sync Cloud" terlebih dahulu.'
          : 'Cloud session is not active yet. Click Enable Cloud Sync first.',
      });
      return;
    }
    setCloudSyncing(true);
    setCloudStatus(null);
    try {
      const ownerAuthorId = currentUser?.role === 'writer' ? (currentUser.authorId || currentUser.id) : undefined;
      const result = await syncStoriesToFirestore(stories, remoteDeletedIds, ownerAuthorId);
      let extraInfo = '';
      let rulesOutdated = false;
      if (isFirebaseAdminUser()) {
        const dirRes = await syncAdminDirectoryToFirestore(allUsers, activities);
        rulesOutdated = dirRes.rulesOutdated;
        if (!dirRes.rulesOutdated && (dirRes.usersSynced > 0 || dirRes.activitiesSynced > 0)) {
          extraInfo = isIndo
            ? ` (${dirRes.usersSynced} akun & ${dirRes.activitiesSynced} aktivitas juga dipantau di Firebase).`
            : ` (${dirRes.usersSynced} accounts & ${dirRes.activitiesSynced} activities synced).`;
        }
      }
      const rulesNote = rulesOutdated
        ? isIndo
          ? ' Data akun (platform_users) belum masuk Firebase karena Firestore Rules di lecrin-novel perlu diperbarui & dipublikasikan dulu.'
          : ' Account directory (platform_users) was blocked — please update and Publish Firestore Rules in lecrin-novel.'
        : '';
      const unpubNote =
        result.unpublishedTitles.length > 0
          ? isIndo
            ? ` Catatan: ${result.unpublishedTitles.length} buku belum berstatus Published (${result.unpublishedTitles.slice(0, 3).join(', ')}) sehingga belum tampil di katalog publik.`
            : ` Note: ${result.unpublishedTitles.length} story/stories are not Published yet.`
          : '';
      const failNote =
        result.failed > 0
          ? isIndo
            ? ` ${result.failed} buku gagal diunggah ke Firebase (${formatFirebaseCloudError(result.firstError, true)}).`
            : ` ${result.failed} story/stories failed to upload (${formatFirebaseCloudError(result.firstError, false)}).`
          : '';
      setCloudStatus({
        type: result.failed > 0 ? 'error' : rulesOutdated ? 'warning' : 'success',
        text: isIndo
          ? `${
              result.uploaded > 0
                ? `Sinkronisasi selesai: ${result.uploaded} buku berhasil disimpan ke Firestore (lecrin-novel).`
                : result.failed > 0
                ? 'Sinkronisasi buku ke Firestore gagal.'
                : 'Semua buku sudah tersinkronisasi dengan Cloud Firestore (lecrin-novel).'
            }${failNote}${extraInfo}${rulesNote}${unpubNote}`
          : `${
              result.uploaded > 0
                ? `Sync complete: ${result.uploaded} stories saved to Firestore (lecrin-novel).`
                : result.failed > 0
                ? 'Story sync to Firestore failed.'
                : 'All stories are already synced with Cloud Firestore.'
            }${failNote}${extraInfo}${rulesNote}${unpubNote}`,
      });
    } catch (err) {
      console.error('Manual Cloud Sync error:', err);
      setCloudStatus({
        type: 'error',
        text: formatFirebaseCloudError(err, isIndo),
      });
    } finally {
      setCloudSyncing(false);
    }
  }, [stories, remoteDeletedIds, currentUser, language, allUsers, activities]);

  const handleConnectCloudSync = React.useCallback(async () => {
    const isIndo = language === 'id';
    setCloudStatus(null);
    try {
      const signInPromise = signInCloudWithGoogle();
      setCloudSyncing(true);
      const cred = await signInPromise;
      const email = cred.user?.email || '';
      if (currentUser?.role === 'admin' && email !== ADMIN_CLOUD_EMAIL) {
        setCloudStatus({
          type: 'warning',
          text: isIndo
            ? `Anda masuk Google sebagai ${email}, bukan akun Admin Cloud (${ADMIN_CLOUD_EMAIL}). Klik "Hubungkan Sync Cloud" lagi dan pilih akun ${ADMIN_CLOUD_EMAIL}.`
            : `Signed in as ${email}, which is not the Admin Cloud account (${ADMIN_CLOUD_EMAIL}). Click Enable Cloud Sync again and choose ${ADMIN_CLOUD_EMAIL}.`,
        });
        return;
      }
      const ownerAuthorId = currentUser?.role === 'writer' ? (currentUser.authorId || currentUser.id) : undefined;
      const result = await syncStoriesToFirestore(stories, remoteDeletedIds, ownerAuthorId);
      let extraInfo = '';
      let rulesOutdated = false;
      if (email === ADMIN_CLOUD_EMAIL) {
        const dirRes = await syncAdminDirectoryToFirestore(allUsers, activities);
        rulesOutdated = dirRes.rulesOutdated;
        if (!dirRes.rulesOutdated && (dirRes.usersSynced > 0 || dirRes.activitiesSynced > 0)) {
          extraInfo = isIndo
            ? ` + ${dirRes.usersSynced} akun & ${dirRes.activitiesSynced} aktivitas.`
            : ` + ${dirRes.usersSynced} accounts & ${dirRes.activitiesSynced} activities.`;
        }
      }
      const rulesNote = rulesOutdated
        ? isIndo
          ? ' Data akun (platform_users) belum masuk Firebase karena Firestore Rules di lecrin-novel belum diperbarui & dipublikasikan.'
          : ' Account directory (platform_users) was blocked — please update and Publish Firestore Rules in lecrin-novel.'
        : '';
      const unpubNote =
        result.unpublishedTitles.length > 0
          ? isIndo
            ? ` Catatan: ${result.unpublishedTitles.length} buku masih berstatus Draft/Review (${result.unpublishedTitles.slice(0, 3).join(', ')}) — klik Publish di menu Books agar tampil di Vercel.`
            : ` Note: ${result.unpublishedTitles.length} story/stories are still Draft/Review — publish them in Books to show on Vercel.`
          : '';
      const failNote =
        result.failed > 0
          ? isIndo
            ? ` ${result.failed} buku gagal diunggah (${formatFirebaseCloudError(result.firstError, true)}).`
            : ` ${result.failed} story/stories failed to upload (${formatFirebaseCloudError(result.firstError, false)}).`
          : '';
      setCloudStatus({
        type: result.failed > 0 ? 'error' : rulesOutdated ? 'warning' : 'success',
        text: isIndo
          ? `${
              result.uploaded > 0
                ? `Terhubung ke lecrin-novel (${email}) — ${result.uploaded} buku berhasil disinkronkan${extraInfo}`
                : result.failed > 0
                ? `Terhubung ke lecrin-novel (${email}) — unggah buku gagal${extraInfo}`
                : `Terhubung ke lecrin-novel (${email}) — seluruh katalog sudah tersinkron${extraInfo}`
            }${failNote}${rulesNote}${unpubNote}`
          : `${
              result.uploaded > 0
                ? `Connected to lecrin-novel (${email}) — ${result.uploaded} stories synced${extraInfo}`
                : result.failed > 0
                ? `Connected to lecrin-novel (${email}) — story upload failed${extraInfo}`
                : `Connected to lecrin-novel (${email}) — catalog is synced${extraInfo}`
            }${failNote}${rulesNote}${unpubNote}`,
      });
    } catch (err) {
      console.error('Google Cloud Sync sign-in error:', err);
      setCloudStatus({
        type: 'error',
        text: formatFirebaseCloudError(err, isIndo),
      });
    } finally {
      setCloudSyncing(false);
    }
  }, [stories, remoteDeletedIds, currentUser, language, allUsers, activities]);

  const lastSyncedDirSigRef = React.useRef<string>('');

  useEffect(() => {
    if (firebaseUser && firebaseUser.emailVerified && (currentUser?.role === 'admin' || currentUser?.role === 'writer')) {
      const ownerAuthorId = currentUser.role === 'writer' ? (currentUser.authorId || currentUser.id) : undefined;
      syncStoriesToFirestore(stories, remoteDeletedIds, ownerAuthorId)
        .then((res) => {
          if (res.failed > 0 && res.firstError) {
            setCloudStatus({
              type: 'error',
              text: formatFirebaseCloudError(res.firstError, language === 'id'),
            });
          }
        })
        .catch((err) => {
          setCloudStatus({
            type: 'error',
            text: formatFirebaseCloudError(err, language === 'id'),
          });
        });
      if (currentUser.role === 'admin' && isFirebaseAdminUser()) {
        const sig = JSON.stringify({
          u: allUsers.map((u) => `${u.id}:${u.status}:${u.role}:${u.lastLogin}`),
          a: activities.slice(0, 40).map((a) => a.id),
        });
        if (lastSyncedDirSigRef.current !== sig) {
          lastSyncedDirSigRef.current = sig;
          syncAdminDirectoryToFirestore(allUsers, activities).catch(() => {});
        }
      }
    }
  }, [firebaseUser, currentUser?.role, allUsers, activities]);

  const publishedStories = React.useMemo(
    () => stories.filter((s) => !s.status || s.status === 'published'),
    [stories]
  );

  const [activeStory, setActiveStory] = useState<Story>(() => stories[0] || STORIES[0]);
  const [selectedBookDetail, setSelectedBookDetail] = useState<Story>(() => stories[0] || STORIES[0]);
  const [hero3dStory, setHero3dStory] = useState<Story>(() => stories[0] || STORIES[0]);
  const [activeChapterNumber, setActiveChapterNumber] = useState<number>(1);
  const [isOpeningStory, setIsOpeningStory] = useState(false);

  // Modal States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [authPromptFeature, setAuthPromptFeature] = useState<string>('');
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [resetPasswordToken, setResetPasswordToken] = useState<string>('');
  const [authInitialAccountType, setAuthInitialAccountType] = useState<'reader' | 'writer'>('reader');
  const [authModalInitialTab, setAuthModalInitialTab] = useState<'login' | 'register'>('login');

  // Route Protection: Admin locked to admin dashboard, Writer locked to writer dashboard, unauthenticated readers cannot enter protected views
  useEffect(() => {
    if (currentUser?.role === 'admin') {
      if (currentView !== 'admin') {
        setCurrentView('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (currentUser?.role === 'writer') {
      if (currentView !== 'writer_dashboard') {
        setCurrentView('writer_dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (currentView === 'admin' || currentView === 'writer_dashboard') {
      if (currentView === 'writer_dashboard' && !currentUser) {
        setAuthInitialAccountType('writer');
      }
      setCurrentView(!currentUser ? 'login' : 'home');
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentView === 'reader' && !currentUser) {
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (currentUser?.role === 'reader' && (currentView === 'login' || currentView === 'register' || currentView === 'forgot_password' || currentView === 'reset_password')) {
      setCurrentView('home');
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentView, currentUser]);

  // Saved Stories in Library (Persistent in localStorage)
  const [savedStoryIds, setSavedStoryIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('lecrin_saved_stories');
      if (stored) return new Set(JSON.parse(stored));
    } catch (e) {}
    return new Set(['the-things-we-never-said', 'after-the-last-train']);
  });

  // Reading Progress (Persistent in localStorage)
  const [readingProgress, setReadingProgress] = useState<Record<string, ReadingProgress>>(() => {
    try {
      const stored = localStorage.getItem('lecrin_reading_progress');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      'the-things-we-never-said': {
        storyId: 'the-things-we-never-said',
        currentChapter: 2,
        percentage: 64,
        lastReadDate: 'Today',
      },
      'after-the-last-train': {
        storyId: 'after-the-last-train',
        currentChapter: 1,
        percentage: 15,
        lastReadDate: 'Yesterday',
      },
    };
  });

  // Recently Viewed Stories
  const [recentlyViewedStories, setRecentlyViewedStories] = useState<Story[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_recently_viewed');
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        const found = ids.map((id) => stories.find((s) => s.id === id)).filter(Boolean) as Story[];
        if (found.length > 0) return found;
      }
    } catch (e) {}
    return [stories[0], stories[1], stories[2]].filter(Boolean);
  });

  // Followed Authors
  const [followedAuthorIds, setFollowedAuthorIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('lecrin_followed_authors');
      if (stored) return new Set(JSON.parse(stored));
    } catch (e) {}
    return new Set(['author-1']);
  });

  // Reading Streak
  const [readingStreak, setReadingStreak] = useState<ReadingStreak>(() => {
    try {
      const stored = localStorage.getItem('lecrin_reading_streak');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      currentStreak: 5,
      longestStreak: 14,
      lastReadDate: 'Today',
    };
  });

  // Reading Goal
  const [readingGoal, setReadingGoal] = useState<ReadingGoal>(() => {
    try {
      const stored = localStorage.getItem('lecrin_reading_goal');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      id: 'goal-2026',
      userId: 'user-1',
      year: 2026,
      target: 20,
      completed: 8,
      createdAt: '2026-01-01',
    };
  });

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_notifications');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      {
        id: 'n-1',
        title: 'Bab Baru Tersedia',
        message: 'Bab 04 «Hal-Hal yang Tak Pernah Kita Katakan» kini dapat dibaca.',
        type: 'new_chapter',
        read: false,
        createdAt: '1 jam lalu',
        storyId: 'the-things-we-never-said',
      },
      {
        id: 'n-2',
        title: 'Karya Terbaru Penulis yang Diikuti',
        message: 'Clara Delacroix baru saja menerbitkan novel baru «Surat-Surat yang Tak Terkirim».',
        type: 'new_story',
        read: false,
        createdAt: '3 jam lalu',
        storyId: 'letters-we-never-sent',
        authorId: 'author-1',
      },
      {
        id: 'n-3',
        title: 'Pengingat Membaca',
        message: 'Kisah Anda «Hal-Hal yang Tak Pernah Kita Katakan» masih menunggu di rak bacaan.',
        type: 'reading_reminder',
        read: true,
        createdAt: 'Kemarin',
        storyId: 'the-things-we-never-said',
      },
      {
        id: 'n-4',
        title: 'Respon Komunitas',
        message: 'Julian V. membalas ulasan Anda tentang akhir kisah Bab 2.',
        type: 'community',
        read: true,
        createdAt: '2 hari lalu',
        storyId: 'the-things-we-never-said',
      },
      {
        id: 'n-5',
        title: 'Pembaruan Cerita Koleksi',
        message: 'Edisi kuratorial baru «Setelah Kereta Terakhir» telah diperbarui dengan ilustrasi sampul.',
        type: 'story_update',
        read: true,
        createdAt: '3 hari lalu',
        storyId: 'after-the-last-train',
      },
    ];
  });

  // Bookmarks
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_bookmarks');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      {
        id: 'bm-1',
        storyId: 'the-things-we-never-said',
        chapterNumber: 2,
        chapterTitle: 'A Map of Small Avoidances',
        timestamp: 'September 28',
        passageSnippet:
          'Avoiding someone you have known since you were six requires an extraordinary amount of cartography...',
      },
      {
        id: 'bm-2',
        storyId: 'after-the-last-train',
        chapterNumber: 1,
        chapterTitle: 'Platform Four at Twilight',
        timestamp: 'September 29',
        passageSnippet:
          'The digital indicator board on Platform 4 blinked twice, shifted into a row of amber dashes...',
      },
    ];
  });

  // Highlights and Private Notes
  const [highlights, setHighlights] = useState<Highlight[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_highlights');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      {
        id: 'hl-1',
        storyId: 'the-things-we-never-said',
        storyTitle: 'The Things We Never Said',
        chapterNumber: 1,
        text: 'If you never say a thing aloud, it stays preserved in amber. But amber is also where dead things stay.',
        note: 'This stopped my heart on the very first page.',
        color: 'rose',
        createdAt: 'September 28',
      },
    ];
  });

  const [privateNotes, setPrivateNotes] = useState<PrivateNote[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_private_notes');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  });

  // Reviews dictionary per story
  const [storyReviews, setStoryReviews] = useState<Record<string, Review[]>>(() => {
    try {
      const stored = localStorage.getItem('lecrin_story_reviews');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {};
  });

  // Persistence side effects
  useEffect(() => {
    try {
      localStorage.setItem('lecrin_saved_stories', JSON.stringify(Array.from(savedStoryIds)));
    } catch (e) {}
  }, [savedStoryIds]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_reading_progress', JSON.stringify(readingProgress));
    } catch (e) {}
  }, [readingProgress]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_bookmarks', JSON.stringify(bookmarks));
    } catch (e) {}
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_highlights', JSON.stringify(highlights));
    } catch (e) {}
  }, [highlights]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_private_notes', JSON.stringify(privateNotes));
    } catch (e) {}
  }, [privateNotes]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_recently_viewed', JSON.stringify(recentlyViewedStories.map((s) => s.id)));
    } catch (e) {}
  }, [recentlyViewedStories]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_followed_authors', JSON.stringify(Array.from(followedAuthorIds)));
    } catch (e) {}
  }, [followedAuthorIds]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_reading_streak', JSON.stringify(readingStreak));
    } catch (e) {}
  }, [readingStreak]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_reading_goal', JSON.stringify(readingGoal));
    } catch (e) {}
  }, [readingGoal]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_notifications', JSON.stringify(notifications));
    } catch (e) {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_story_reviews', JSON.stringify(storyReviews));
    } catch (e) {}
  }, [storyReviews]);

  // URL Hash routing listener for /book/:bookId, /reset-password, /forgot-password, /writer*, and /404
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;

      // Admin khusus dashboard admin saja, tidak boleh masuk ke tampilan pembaca
      if (currentUser?.role === 'admin') {
        setCurrentView('admin');
        return;
      }

      // Penulis diarahkan ke dashboard penulis khusus
      if (currentUser?.role === 'writer') {
        setCurrentView('writer_dashboard');
        return;
      }

      // Jika user sudah login (role reader) dan hash adalah halaman auth/login/reset, arahkan ke home dan bersihkan hash
      if (
        currentUser &&
        (hash === '#/login' ||
          hash === '#/masuk' ||
          hash === '#/register' ||
          hash === '#/daftar' ||
          hash === '#/writer-login' ||
          hash === '#/writer-register' ||
          hash.startsWith('#/reset-password') ||
          hash === '#/forgot-password' ||
          hash === '#/lupa-password')
      ) {
        window.location.hash = '';
        setCurrentView('home');
        return;
      }

      if (hash === '#/admin' || hash === '#/admin-dashboard') {
        window.location.hash = '';
        setCurrentView(!currentUser ? 'login' : 'home');
      } else if (hash === '#/writer-dashboard' || hash === '#/writer' || hash === '#/penulis') {
        window.location.hash = '';
        if (!currentUser) {
          setAuthInitialAccountType('writer');
          setCurrentView('login');
        } else {
          setCurrentView('home');
        }
      } else if (hash === '#/writer-login') {
        setAuthInitialAccountType('writer');
        setCurrentView('login');
      } else if (hash === '#/writer-register') {
        setAuthInitialAccountType('writer');
        setCurrentView('register');
      } else if (hash.startsWith('#/book/')) {
        const bookId = hash.replace('#/book/', '').trim();
        const found = publishedStories.find((s) => s.id === bookId);
        if (found) {
          setSelectedBookDetail(found);
          setCurrentView('book_detail');
        } else {
          setCurrentView('not_found');
        }
      } else if (hash.startsWith('#/reset-password')) {
        let token = '';
        if (hash.includes('token=')) {
          token = hash.split('token=')[1]?.split('&')[0] || '';
        } else if (hash.startsWith('#/reset-password/')) {
          token = hash.replace('#/reset-password/', '').split('?')[0] || '';
        }
        setResetPasswordToken(decodeURIComponent(token));
        setCurrentView('reset_password');
      } else if (hash === '#/forgot-password' || hash === '#/lupa-password') {
        setCurrentView('forgot_password');
      } else if (hash === '#/login' || hash === '#/masuk') {
        setAuthInitialAccountType('reader');
        setCurrentView('login');
      } else if (hash === '#/register' || hash === '#/daftar') {
        setAuthInitialAccountType('reader');
        setCurrentView('register');
      } else if (hash === '#/404' || hash === '#/not-found') {
        setCurrentView('not_found');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [publishedStories, currentUser]);

  // Navigation to Book Detail Page
  const handleOpenBookDetail = (story: Story) => {
    // Add to recently viewed
    setRecentlyViewedStories((prev) => {
      const filtered = prev.filter((s) => s.id !== story.id);
      return [story, ...filtered].slice(0, 8);
    });

    setSelectedBookDetail(story);
    setCurrentView('book_detail');
    window.location.hash = `#/book/${story.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Story Management (Create story: Writer-only, scoped to current writer account)
  const handleAddStory = (newStory: Story) => {
    if (!currentUser || currentUser.role !== 'writer') return;

    const ownerAuthorId = currentUser.authorId || currentUser.id;
    const safeStatus = newStory.status === 'draft' ? 'draft' : 'pending_review';
    const scopedStory: Story = {
      ...newStory,
      authorId: ownerAuthorId,
      author: currentUser.name,
      status: safeStatus,
      featured: false,
    };

    setStories((prev) => {
      const updated = [scopedStory, ...prev];
      try {
        localStorage.setItem('lecrin_published_stories', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    const isIndo = language === 'id';
    const bookLabel = scopedStory.titleId || scopedStory.title;
    saveStoryToFirestore(scopedStory)
      .then((saved) => {
        if (!saved) {
          setCloudStatus({
            type: 'warning',
            text: isIndo
              ? `«${bookLabel}» baru tersimpan di browser ini dan BELUM masuk ke Firebase (stories) karena Sync Cloud belum dihubungkan. Klik "Hubungkan Sync Cloud" di kanan atas untuk mengunggahnya ke Firebase.`
              : `"${scopedStory.title}" was only saved locally and NOT sent to Firebase because Cloud Sync is not connected. Click "Enable Cloud Sync" above to upload it.`,
          });
        } else {
          setCloudStatus({
            type: 'success',
            text: isIndo
              ? `«${bookLabel}» berhasil disimpan ke Firebase Firestore (koleksi stories).`
              : `"${scopedStory.title}" saved to Firebase Firestore (stories collection).`,
          });
        }
      })
      .catch((err) => {
        console.error('Failed to sync new story to Firestore:', err);
        setCloudStatus({
          type: 'error',
          text: isIndo
            ? `Gagal menyimpan «${bookLabel}» ke Firebase (stories): ${formatFirebaseCloudError(err, true)}`
            : `Failed saving "${scopedStory.title}" to Firebase (stories): ${formatFirebaseCloudError(err, false)}`,
        });
      });
  };

  // Story Management (Update story: Admin reviews/manages all; Writer updates only own stories)
  const handleUpdateStory = (updatedStory: Story) => {
    if (!currentUser) return;
    const isAdminUser = currentUser.role === 'admin';
    const isWriterUser = currentUser.role === 'writer';
    if (!isAdminUser && !isWriterUser) return;

    const ownerAuthorId = currentUser.authorId || currentUser.id;
    const currentExisting = stories.find((s) => s.id === updatedStory.id);
    if (!currentExisting) return;
    if (isWriterUser && currentExisting.authorId !== ownerAuthorId) return;

    const sanitizedStory: Story = isWriterUser
      ? {
          ...updatedStory,
          authorId: currentExisting.authorId,
          author: currentExisting.author,
          featured: currentExisting.featured,
          status:
            updatedStory.status === 'published' && currentExisting.status !== 'published'
              ? 'pending_review'
              : updatedStory.status,
        }
      : updatedStory;

    setStories((prev) => {
      const existing = prev.find((s) => s.id === sanitizedStory.id);
      if (!existing) return prev;
      if (isWriterUser && existing.authorId !== ownerAuthorId) return prev;

      const updated = prev.map((s) => (s.id === existing.id ? sanitizedStory : s));
      try {
        localStorage.setItem('lecrin_published_stories', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    if (selectedBookDetail.id === sanitizedStory.id) {
      setSelectedBookDetail(sanitizedStory);
    }
    if (activeStory.id === sanitizedStory.id) {
      setActiveStory(sanitizedStory);
    }
    setRecentlyViewedStories((prev) =>
      prev.map((rv) => (rv.id === sanitizedStory.id ? sanitizedStory : rv))
    );

    if (isAdminUser && currentExisting.status !== 'published' && sanitizedStory.status === 'published') {
      const notif: NotificationItem = {
        id: `n-${Date.now()}`,
        title: 'Karya Baru Diterbitkan',
        message: `«${sanitizedStory.titleId || sanitizedStory.title}» oleh ${sanitizedStory.author} telah tersedia.`,
        type: 'new_story',
        read: false,
        createdAt: 'Baru saja',
        storyId: sanitizedStory.id,
        authorId: sanitizedStory.authorId,
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    const isIndo = language === 'id';
    const bookLabel = sanitizedStory.titleId || sanitizedStory.title;
    saveStoryToFirestore(sanitizedStory)
      .then((saved) => {
        if (!saved) {
          setCloudStatus({
            type: 'warning',
            text: isIndo
              ? `Perubahan «${bookLabel}» baru tersimpan di browser ini dan BELUM masuk ke Firebase karena Sync Cloud belum aktif. Klik "Hubungkan Sync Cloud" di atas.`
              : `Updates to "${sanitizedStory.title}" were saved locally only because Cloud Sync is not connected.`,
          });
        } else {
          setCloudStatus({
            type: 'success',
            text: isIndo
              ? `Perubahan «${bookLabel}» berhasil disinkronkan ke Firebase Firestore (stories).`
              : `Updates to "${sanitizedStory.title}" synced to Firebase Firestore.`,
          });
        }
      })
      .catch((err) => {
        console.error('Failed to sync updated story to Firestore:', err);
        setCloudStatus({
          type: 'error',
          text: isIndo
            ? `Gagal memperbarui «${bookLabel}» di Firebase: ${formatFirebaseCloudError(err, true)}`
            : `Failed updating "${sanitizedStory.title}" in Firebase: ${formatFirebaseCloudError(err, false)}`,
        });
      });
  };

  // Delete Book (Admin can delete any story; Writer can delete only own stories)
  const handleDeleteStory = (storyId: string) => {
    if (!currentUser) return;
    const isAdminUser = currentUser.role === 'admin';
    const isWriterUser = currentUser.role === 'writer';
    if (!isAdminUser && !isWriterUser) return;

    const ownerAuthorId = currentUser.authorId || currentUser.id;

    setStories((prev) => {
      const target = prev.find((s) => s.id === storyId);
      if (!target) return prev;
      if (isWriterUser && target.authorId !== ownerAuthorId) {
        return prev;
      }

      const updated = prev.filter((s) => s.id !== storyId);
      try {
        localStorage.setItem('lecrin_published_stories', JSON.stringify(updated));
        const deletedRaw = localStorage.getItem('lecrin_deleted_story_ids');
        const deletedArr: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
        if (Array.isArray(deletedArr) && !deletedArr.includes(storyId)) {
          localStorage.setItem('lecrin_deleted_story_ids', JSON.stringify([...deletedArr, storyId]));
        }
      } catch (e) {}
      return updated;
    });

    setRecentlyViewedStories((prev) => prev.filter((rv) => rv.id !== storyId));

    deleteStoryFromFirestore(storyId).catch((err) => {
      console.error('Failed to delete story from Firestore:', err);
      setCloudStatus({
        type: 'error',
        text: formatFirebaseCloudError(err, language === 'id'),
      });
    });
  };

  // Require Auth for Protected Reader Features
  const requireAuth = (featureName: string, action: () => void) => {
    if (!currentUser) {
      setAuthPromptFeature(featureName);
      setIsAuthPromptOpen(true);
      return;
    }
    action();
  };

  // Toggle Save Story to Library
  const handleToggleSaveStory = (story: Story) => {
    requireAuth(
      language === 'id' ? 'Menyimpan ke Rak Buku' : 'Save Story to Library',
      () => {
        setSavedStoryIds((prev) => {
          const next = new Set(prev);
          if (next.has(story.id)) {
            next.delete(story.id);
          } else {
            next.add(story.id);
            addActivity({
              type: 'save',
              title: 'Cerita ditambahkan ke rak',
              username: currentUser?.username || 'pembaca',
              timestamp: 'Baru saja',
              detail: `Menyimpan «${story.titleId || story.title}»`,
            });
          }
          return next;
        });
      }
    );
  };

  // Author Following Toggle
  const handleToggleFollowAuthor = (authorId: string) => {
    requireAuth(
      language === 'id' ? 'Mengikuti Penulis' : 'Follow Author',
      () => {
        setFollowedAuthorIds((prev) => {
          const next = new Set(prev);
          if (next.has(authorId)) {
            next.delete(authorId);
          } else {
            next.add(authorId);
            const author = AUTHORS[authorId];
            const authorName = author?.name || 'Penulis';
            // Add notification
            const newNotif: NotificationItem = {
              id: `notif-${Date.now()}`,
              title: 'Mengikuti Penulis',
              message: `Anda sekarang mengikuti ${authorName}. Anda akan menerima pemberitahuan setiap ada bab atau karya baru.`,
              type: 'community',
              read: false,
              createdAt: 'Baru saja',
              authorId,
            };
            setNotifications((n) => [newNotif, ...n]);
          }
          return next;
        });
      }
    );
  };

  // Add Review
  const handleAddReview = (storyId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userHandle: currentUser.username,
      avatar: currentUser.avatar,
      rating,
      content: comment,
      date: language === 'id' ? 'Baru saja' : 'Just now',
      likes: 0,
      createdAt: language === 'id' ? 'Baru saja' : 'Just now',
    };

    setStoryReviews((prev) => {
      const existing = prev[storyId] || [];
      return { ...prev, [storyId]: [newRev, ...existing] };
    });

    setStories((prev) => {
      const updatedStories = prev.map((s) => {
        if (s.id !== storyId) return s;
        const nextReviews = [newRev, ...(s.reviews || [])];
        const avg = nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextReviews.length;
        const updatedStory: Story = {
          ...s,
          reviews: nextReviews,
          rating: Number(avg.toFixed(2)),
          ratingCount: nextReviews.length,
        };
        if (selectedBookDetail.id === storyId) {
          setSelectedBookDetail(updatedStory);
        }
        if (activeStory.id === storyId) {
          setActiveStory(updatedStory);
        }
        return updatedStory;
      });
      try {
        localStorage.setItem('lecrin_published_stories', JSON.stringify(updatedStories));
      } catch (e) {}
      const updatedTarget = updatedStories.find((s) => s.id === storyId);
      if (updatedTarget) {
        saveStoryToFirestore(updatedTarget).catch(() => {});
      }
      return updatedStories;
    });
  };

  // Delete Review
  const handleDeleteReview = (storyId: string, reviewId: string) => {
    setStoryReviews((prev) => {
      const existing = prev[storyId] || [];
      return { ...prev, [storyId]: existing.filter((r) => r.id !== reviewId) };
    });

    setStories((prev) => {
      const updatedStories = prev.map((s) => {
        if (s.id !== storyId) return s;
        const nextReviews = (s.reviews || []).filter((r) => r.id !== reviewId);
        const avg =
          nextReviews.length > 0
            ? nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextReviews.length
            : 5.0;
        const updatedStory: Story = {
          ...s,
          reviews: nextReviews,
          rating: Number(avg.toFixed(2)),
          ratingCount: nextReviews.length,
        };
        if (selectedBookDetail.id === storyId) {
          setSelectedBookDetail(updatedStory);
        }
        if (activeStory.id === storyId) {
          setActiveStory(updatedStory);
        }
        return updatedStory;
      });
      try {
        localStorage.setItem('lecrin_published_stories', JSON.stringify(updatedStories));
      } catch (e) {}
      const updatedTarget = updatedStories.find((s) => s.id === storyId);
      if (updatedTarget) {
        saveStoryToFirestore(updatedTarget).catch(() => {});
      }
      return updatedStories;
    });
  };

  // Mark Story as Finished (idempotent so scrolling at the bottom never double-counts)
  const handleMarkFinished = (storyId: string) => {
    const existingProg = readingProgress[storyId];
    const alreadyCompleted = Boolean(existingProg?.completed || (existingProg?.percentage ?? 0) >= 100);
    const story = stories.find((s) => s.id === storyId);
    const lastChapter = story?.chapters ? story.chapters.length : 1;

    handleUpdateProgress(storyId, lastChapter, 100, true);

    if (!alreadyCompleted) {
      setReadingGoal((prev) => ({
        ...prev,
        completed: Math.min(prev.target, prev.completed + 1),
      }));
      if (currentUser) {
        addActivity({
          type: 'complete',
          title: 'Pembaca menyelesaikan cerita',
          username: currentUser.username,
          timestamp: 'Baru saja',
          detail: `Menamatkan «${story ? (story.titleId || story.title) : storyId}»`,
        });
      }
      const storyTitle = story ? (language === 'id' && story.titleId ? story.titleId : story.title) : 'Buku';
      const notif: NotificationItem = {
        id: `finished-${storyId}-${Date.now()}`,
        title: language === 'id' ? 'Novel Berhasil Ditamatkan! ✦' : 'Novel Completed! ✦',
        message: language === 'id'
          ? `Selamat! Anda telah menamatkan novel «${storyTitle}». Karya ini telah ditandai tamat di rak baca Anda.`
          : `Congratulations! You have completed «${storyTitle}».`,
        type: 'story_update',
        read: false,
        createdAt: language === 'id' ? 'Baru saja' : 'Just now',
        storyId,
      };
      setNotifications((prev) => [notif, ...prev.filter((n) => !n.id.startsWith(`finished-${storyId}`))]);
    }
  };

  // Read Story: pembaca belum login tidak bisa baca dan langsung diarahkan ke form login; admin & penulis khusus dashboard masing-masing
  const handleReadStory = (story: Story, chapterNum: number = 1) => {
    if (!currentUser) {
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentUser.role === 'admin') {
      setCurrentView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentUser.role === 'writer') {
      setCurrentView('writer_dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (story.status && story.status !== 'published') {
      return;
    }

    // Add to recently viewed
    setRecentlyViewedStories((prev) => {
      const filtered = prev.filter((s) => s.id !== story.id);
      return [story, ...filtered].slice(0, 8);
    });

    setActiveStory(story);
    setActiveChapterNumber(chapterNum);
    setCurrentView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Perilaku tombol "Mulai Membaca": jika belum login langsung ke form login, jika sudah login ke koleksi buku Home
  const handleStartReadingCTA = () => {
    if (!currentUser) {
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentView('home');
      const shelf = document.getElementById('koleksi-cerita');
      if (shelf) {
        shelf.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleCinematicOpenBook = (story: Story) => {
    if (!currentUser) {
      setCurrentView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setIsOpeningStory(true);
    setTimeout(() => {
      handleReadStory(story, 1);
      setIsOpeningStory(false);
    }, 700);
  };

  const handleUpdateProgress = (storyId: string, chapter: number, percentage: number, completed?: boolean) => {
    setReadingProgress((prev) => {
      const prevEntry = prev[storyId];
      return {
        ...prev,
        [storyId]: {
          storyId,
          currentChapter: chapter,
          percentage: prevEntry?.completed ? 100 : percentage,
          lastReadDate: 'Today',
          completed: completed ?? prevEntry?.completed ?? percentage >= 100,
        },
      };
    });
  };

  const handleAddBookmark = (bm: Omit<Bookmark, 'id' | 'timestamp'>) => {
    requireAuth(
      language === 'id' ? 'Menandai Halaman' : 'Bookmark Chapter',
      () => {
        const newBm: Bookmark = {
          ...bm,
          id: `bm-${Date.now()}`,
          timestamp: 'Today',
        };
        setBookmarks((prev) => [newBm, ...prev]);
      }
    );
  };

  const handleRemoveBookmark = (bookmarkId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
  };

  const handleAddHighlight = (highlightData: Omit<Highlight, 'id' | 'createdAt'>) => {
    requireAuth(
      language === 'id' ? 'Menyimpan Sorotan & Catatan' : 'Highlight Passage',
      () => {
        const newHl: Highlight = {
          ...highlightData,
          id: `hl-${Date.now()}`,
          createdAt: 'Just now',
        };
        setHighlights((prev) => [newHl, ...prev]);
      }
    );
  };

  const handleRemoveHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  const handleAddPrivateNote = (noteData: Omit<PrivateNote, 'id' | 'createdAt'>) => {
    requireAuth(
      language === 'id' ? 'Menyimpan Catatan Rahasia' : 'Save Private Note',
      () => {
        const newNote: PrivateNote = {
          ...noteData,
          userId: currentUser?.id || noteData.userId,
          id: `note-${Date.now()}`,
          createdAt: language === 'id' ? 'Baru saja' : 'Just now',
        };
        setPrivateNotes((prev) => [newNote, ...prev]);
      }
    );
  };

  const handleDeletePrivateNote = (id: string) => {
    setPrivateNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleOpenAuthor = (authorId: string) => {
    const author = AUTHORS[authorId] || Object.values(AUTHORS)[0];
    setSelectedAuthor(author);
  };

  // Continue reading item (authenticated or active reader progress > 0 and < 100)
  const continueStoryCandidate = publishedStories.find(
    (s) => readingProgress[s.id] && readingProgress[s.id].percentage > 0 && readingProgress[s.id].percentage < 100
  );

  const visibleRecentlyViewed = React.useMemo(
    () =>
      recentlyViewedStories
        .map((rv) => publishedStories.find((ps) => ps.id === rv.id))
        .filter(Boolean) as Story[],
    [recentlyViewedStories, publishedStories]
  );

  const activeHeroStory = React.useMemo(
    () => publishedStories.find((s) => s.id === hero3dStory.id) || publishedStories[0] || stories[0],
    [publishedStories, hero3dStory, stories]
  );

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsReadNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllAsReadNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    setIsNotificationsOpen(false);
    if (notif.storyId) {
      const found = publishedStories.find((s) => s.id === notif.storyId);
      if (found) {
        handleOpenBookDetail(found);
      }
    }
  };

  const savedStoryList = publishedStories.filter((s) => savedStoryIds.has(s.id));

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] flex flex-col font-sans">
      {/* Top Bar Navigation */}
      {currentView !== 'reader' &&
        currentView !== 'admin' &&
        currentView !== 'writer_dashboard' &&
        currentView !== 'login' &&
        currentView !== 'register' &&
        currentView !== 'forgot_password' &&
        currentView !== 'reset_password' && (
        <Navbar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            if (view === 'home') {
              window.location.hash = '';
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSearch={() => setIsSearchOpen(true)}
          savedCount={savedStoryIds.size}
          onOpenProfile={() => {
            if (!currentUser) {
              setAuthPromptFeature(language === 'id' ? 'Profil Pembaca' : 'Reader Profile');
              setIsAuthPromptOpen(true);
            } else {
              setIsProfileOpen(true);
            }
          }}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          currentUser={currentUser}
          onOpenAuthModal={() => {
            setAuthModalInitialTab('login');
            setIsAuthModalOpen(true);
          }}
          onSignOut={logout}
          onRequestAuth={() => {
            setAuthPromptFeature(language === 'id' ? 'Koleksi Pembaca' : 'Reader Library');
            setIsAuthPromptOpen(true);
          }}
          unreadNotificationsCount={unreadNotificationsCount}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />
      )}

      {/* Main Content Router */}
      <main className="flex-1">
        {/* VIEW 1: HOME PAGE */}
        {currentView === 'home' && (
          <div>
            {/* Signature Hero with 3D Interactive Hardcover Book */}
            <HeroSection
              featuredStory={activeHeroStory}
              onOpenStory={handleStartReadingCTA}
              onExplore={() => {
                setCurrentView('discover');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isOpeningStory={isOpeningStory}
              language={language}
              allStories={publishedStories}
              onSelectStory={(id) => {
                const found = publishedStories.find((s) => s.id === id);
                if (found) setHero3dStory(found);
              }}
            />

            {/* CONTINUE READING (Item 2: Authenticated readers / active progress) */}
            {currentUser && continueStoryCandidate && readingProgress[continueStoryCandidate.id] && (
              <ContinueReadingBanner
                story={continueStoryCandidate}
                progress={readingProgress[continueStoryCandidate.id]}
                onContinue={(s, ch) => handleReadStory(s, ch)}
                language={language}
              />
            )}

            {/* RECENTLY VIEWED (Item 4: Minimal, shows recently opened books) */}
            {visibleRecentlyViewed.length > 0 && (
              <RecentlyViewedSection
                stories={visibleRecentlyViewed}
                onOpenStory={handleOpenBookDetail}
                language={language}
              />
            )}

            {/* Current Literary Selections Shelf */}
            <div id="koleksi-cerita">
              <StoryShelf
              title={language === 'id' ? 'Koleksi Sastra Pilihan' : 'Current Literary Selections'}
              kicker={language === 'id' ? 'Ruang Baca' : 'The Reading Rooms'}
              subtitle={
                language === 'id'
                  ? 'Kisah fiksi remaja tentang cinta pertama, persahabatan tulus, dan hari-hari sekolah yang tak terlupakan.'
                  : 'Wholesome young adult narratives of first loves and unforgettable school terms.'
              }
              stories={publishedStories}
              onRead={(s) => handleReadStory(s, 1)}
              onOpenBookDetail={handleOpenBookDetail}
              onToggleSave={handleToggleSaveStory}
              savedStoryIds={savedStoryIds}
              onAuthorClick={handleOpenAuthor}
              language={language}
              onViewAll={() => {
                setCurrentView('discover');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            </div>

            {/* Mood Discovery Curated Feature */}
            <MoodSelector
              stories={publishedStories}
              onRead={(s) => handleReadStory(s, 1)}
              onOpenBookDetail={handleOpenBookDetail}
              onToggleSave={handleToggleSaveStory}
              savedStoryIds={savedStoryIds}
              onAuthorClick={handleOpenAuthor}
              language={language}
            />

            {/* Curated Pull Quote Break */}
            <section className="py-24 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2] text-center">
              <div className="max-w-3xl mx-auto">
                <span className="text-[10px] tracking-[0.3em] uppercase text-[#8C7E78] block mb-6">
                  {language === 'id' ? 'Dari Komunitas Pembaca Kami' : 'From Our Community'}
                </span>
                <blockquote className="font-serif italic text-2xl sm:text-3xl lg:text-4xl text-[#23201E] leading-relaxed mb-6 font-light">
                  {language === 'id'
                    ? '«Membaca kisah-kisah ini terasa seperti melangkah ke dalam keheningan setengah jam setelah bel terakhir berbunyi, ketika seisi sekolah diselimuti hangatnya cahaya emas matahari sore.»'
                    : '«Reading these stories feels like stepping into that quiet half-hour after the final bell, when the entire school is golden with afternoon light.»'}
                </blockquote>
                <div className="text-xs uppercase tracking-[0.2em] text-[#8C7E78] font-sans">
                  {language === 'id' ? '— Céline M. · Pembaca di Lyon' : '— Céline M. · Reader in Lyon'}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* VIEW: DEDICATED BOOK DETAIL PAGE (Item 1: /book/:bookId) */}
        {currentView === 'book_detail' && selectedBookDetail && (
          <BookDetailPage
            story={selectedBookDetail}
            readingProgress={readingProgress[selectedBookDetail.id]}
            isSaved={savedStoryIds.has(selectedBookDetail.id)}
            isBookmarked={bookmarks.some((b) => b.storyId === selectedBookDetail.id)}
            onRead={(s, ch) => handleReadStory(s, ch || 1)}
            onToggleSave={handleToggleSaveStory}
            onToggleBookmark={(s, ch) => {
              const chObj = s.chapters[ch - 1] || s.chapters[0];
              handleAddBookmark({
                storyId: s.id,
                chapterNumber: ch,
                chapterTitle: chObj?.title || `Chapter ${ch}`,
                passageSnippet: chObj?.paragraphs?.[0] || s.description,
              });
            }}
            onAuthorClick={handleOpenAuthor}
            onBack={() => {
              setCurrentView('home');
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            language={language}
            currentUser={currentUser}
            isFollowingAuthor={followedAuthorIds.has(selectedBookDetail.authorId)}
            onToggleFollowAuthor={handleToggleFollowAuthor}
            onAddReview={handleAddReview}
            onDeleteReview={handleDeleteReview}
            allStories={publishedStories}
            onOpenBookDetail={handleOpenBookDetail}
            onRequireAuth={(feature) => {
              setAuthPromptFeature(feature);
              setIsAuthPromptOpen(true);
            }}
          />
        )}

        {/* VIEW 2: DISCOVER PAGE */}
        {currentView === 'discover' && (
          <DiscoverPage
            stories={publishedStories}
            onRead={(s) => handleReadStory(s, 1)}
            onOpenBookDetail={handleOpenBookDetail}
            onToggleSave={handleToggleSaveStory}
            savedStoryIds={savedStoryIds}
            readingProgress={readingProgress}
            onAuthorClick={handleOpenAuthor}
            language={language}
          />
        )}

        {/* VIEW 3: GENRE PAGE */}
        {currentView === 'genre' && (
          <GenrePage
            stories={publishedStories}
            onRead={(s) => handleReadStory(s, 1)}
            onOpenBookDetail={handleOpenBookDetail}
            onToggleSave={handleToggleSaveStory}
            savedStoryIds={savedStoryIds}
            onAuthorClick={handleOpenAuthor}
            language={language}
          />
        )}

        {/* VIEW 4: LIBRARY PAGE (With Streak, Goals, Bookmarks, Notes, History) */}
        {currentView === 'library' && (
          <LibraryPage
            stories={publishedStories}
            savedStoryIds={savedStoryIds}
            readingProgress={readingProgress}
            bookmarks={bookmarks}
            highlights={highlights}
            privateNotes={privateNotes}
            recentlyViewed={visibleRecentlyViewed}
            readingStreak={readingStreak}
            readingGoal={readingGoal}
            onUpdateGoalTarget={(target) => setReadingGoal((prev) => ({ ...prev, target }))}
            onRead={handleReadStory}
            onOpenBookDetail={handleOpenBookDetail}
            onToggleSave={handleToggleSaveStory}
            onRemoveBookmark={handleRemoveBookmark}
            onRemoveHighlight={handleRemoveHighlight}
            onDeleteNote={handleDeletePrivateNote}
            onExplore={() => {
              setCurrentView('discover');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            language={language}
          />
        )}

        {/* VIEW 5: COMMUNITY PAGE */}
        {currentView === 'community' && (
          <CommunityPage
            stories={publishedStories}
            onRead={(s) => handleReadStory(s, 1)}
            onAuthorClick={handleOpenAuthor}
            language={language}
            currentUser={currentUser}
            followedAuthorIds={followedAuthorIds}
            onToggleFollowAuthor={handleToggleFollowAuthor}
            onAddReview={handleAddReview}
            onRequireAuth={(feature) => {
              setAuthPromptFeature(feature);
              setIsAuthPromptOpen(true);
            }}
          />
        )}

        {/* VIEW 6: READER PAGE */}
        {currentView === 'reader' && (
          <ReaderPage
            story={activeStory}
            initialChapter={activeChapterNumber}
            onClose={() => {
              setCurrentView('home');
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onUpdateProgress={handleUpdateProgress}
            bookmarks={bookmarks}
            onAddBookmark={handleAddBookmark}
            onRemoveBookmark={handleRemoveBookmark}
            highlights={highlights}
            onAddHighlight={handleAddHighlight}
            onRemoveHighlight={handleRemoveHighlight}
            privateNotes={privateNotes}
            onAddPrivateNote={handleAddPrivateNote}
            currentUserId={currentUser?.id}
            onMarkFinished={handleMarkFinished}
            onOpenReviewModal={(s) => handleOpenBookDetail(s)}
            allStories={publishedStories}
            onOpenOtherStory={(s) => handleReadStory(s, 1)}
          />
        )}

        {/* VIEW 7: DEDICATED ADMIN DASHBOARD */}
        {currentView === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboard
            stories={stories}
            readingProgress={readingProgress}
            savedStoryIds={savedStoryIds}
            onAddStory={handleAddStory}
            onUpdateStory={handleUpdateStory}
            onDeleteStory={handleDeleteStory}
            onReadStory={(s) => handleReadStory(s, 1)}
            onPreviewAsReader={(s) => handleOpenBookDetail(s)}
            onReturnToReader={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSignOut={() => {
              logout();
              window.location.hash = '';
              setCurrentView('home');
            }}
            language={language}
            cloudConnected={Boolean(firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_CLOUD_EMAIL)}
            cloudUserEmail={firebaseUser?.email || undefined}
            cloudSyncing={cloudSyncing}
            cloudStatus={cloudStatus}
            onDismissCloudStatus={() => setCloudStatus(null)}
            onConnectCloudSync={handleConnectCloudSync}
            onManualCloudSync={handleManualCloudSync}
            onPublishNotification={(newNotif) => {
              const notifItem: NotificationItem = {
                id: `notif-${Date.now()}`,
                title: newNotif.title,
                message: newNotif.message,
                type: newNotif.type,
                read: false,
                createdAt: language === 'id' ? 'Baru saja' : 'Just now',
                storyId: newNotif.storyId,
              };
              setNotifications((prev) => [notifItem, ...prev]);
            }}
          />
        )}

        {/* VIEW 7B: DEDICATED WRITER DASHBOARD */}
        {currentView === 'writer_dashboard' && currentUser?.role === 'writer' && (
          <WriterDashboard
            stories={stories}
            readingProgress={readingProgress}
            onAddStory={handleAddStory}
            onUpdateStory={handleUpdateStory}
            onDeleteStory={handleDeleteStory}
            onSignOut={() => {
              logout();
              window.location.hash = '';
              setCurrentView('home');
            }}
            language={language}
            cloudConnected={Boolean(firebaseUser && firebaseUser.emailVerified)}
            cloudUserEmail={firebaseUser?.email || undefined}
            cloudSyncing={cloudSyncing}
            cloudStatus={cloudStatus}
            onDismissCloudStatus={() => setCloudStatus(null)}
            onConnectCloudSync={handleConnectCloudSync}
            onManualCloudSync={handleManualCloudSync}
          />
        )}

        {/* VIEW 8: AUTHENTICATION PAGE (SIGN IN / REGISTER / FORGOT / RESET) */}
        {(currentView === 'login' || currentView === 'register' || currentView === 'forgot_password' || currentView === 'reset_password') && (
          <AuthPage
            initialMode={currentView}
            initialAccountType={authInitialAccountType}
            resetToken={resetPasswordToken}
            onSuccess={(role) => {
              window.location.hash = '';
              setResetPasswordToken('');
              setAuthInitialAccountType('reader');
              if (role === 'admin') {
                setCurrentView('admin');
              } else if (role === 'writer') {
                setCurrentView('writer_dashboard');
              } else {
                setCurrentView('home');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCancel={() => {
              window.location.hash = '';
              setResetPasswordToken('');
              setAuthInitialAccountType('reader');
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={(newMode, token) => {
              setCurrentView(newMode);
              if (token) {
                setResetPasswordToken(token);
              } else if (newMode === 'login' || newMode === 'register') {
                setResetPasswordToken('');
              }
              if (newMode === 'forgot_password') {
                window.location.hash = '#/forgot-password';
              } else if (newMode === 'reset_password') {
                window.location.hash = token ? `#/reset-password?token=${encodeURIComponent(token)}` : '#/reset-password';
              } else if (newMode === 'login') {
                window.location.hash = '#/login';
              } else if (newMode === 'register') {
                window.location.hash = '#/register';
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            language={language}
          />
        )}

        {/* VIEW 9: 404 NOT FOUND PAGE (Item 18) */}
        {currentView === 'not_found' && (
          <NotFoundPage
            onReturnHome={() => {
              setCurrentView('home');
              window.location.hash = '';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            language={language}
          />
        )}
      </main>

      {/* Global Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        stories={publishedStories}
        onRead={(s) => handleReadStory(s, 1)}
        onOpenBookDetail={handleOpenBookDetail}
        onToggleSave={handleToggleSaveStory}
        savedStoryIds={savedStoryIds}
        language={language}
        onAuthorClick={handleOpenAuthor}
        onGenreClick={() => {
          setCurrentView('genre');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        savedStories={savedStoryList}
        bookmarks={bookmarks}
        highlights={highlights}
        readingProgress={readingProgress}
        onRead={(s) => handleReadStory(s, 1)}
        language={language}
        currentUser={currentUser || undefined}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      <AuthorModal
        author={selectedAuthor}
        onClose={() => setSelectedAuthor(null)}
        stories={publishedStories}
        onRead={(s) => handleReadStory(s, 1)}
        onOpenBookDetail={handleOpenBookDetail}
        language={language}
        isFollowing={selectedAuthor ? followedAuthorIds.has(selectedAuthor.id) : false}
        onToggleFollow={handleToggleFollowAuthor}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsReadNotification}
        onMarkAllAsRead={handleMarkAllAsReadNotifications}
        onNotificationClick={handleNotificationClick}
        language={language}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authModalInitialTab}
        onSelectUser={(u) => {
          switchUser(u);
          if (u.role === 'admin') {
            setCurrentView('admin');
          } else if (u.role === 'writer') {
            setCurrentView('writer_dashboard');
          } else {
            setCurrentView('home');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onReaderLoginSuccess={() => {
          setCurrentView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
        onNavigateToAdmin={() => {
          setCurrentView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateToWriter={() => {
          setCurrentView('writer_dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onForgotPassword={() => {
          setIsAuthModalOpen(false);
          setCurrentView('forgot_password');
          window.location.hash = '#/forgot-password';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        featureTitle={authPromptFeature}
        onSignIn={() => {
          setIsAuthPromptOpen(false);
          setAuthModalInitialTab('login');
          setIsAuthModalOpen(true);
        }}
        onRegister={() => {
          setIsAuthPromptOpen(false);
          setAuthModalInitialTab('register');
          setIsAuthModalOpen(true);
        }}
        language={language}
      />

      {/* Editorial Footer (Hidden in Reader, Admin, Writer Dashboard, and Auth Views) */}
      {currentView !== 'reader' &&
        currentView !== 'admin' &&
        currentView !== 'writer_dashboard' &&
        currentView !== 'login' &&
        currentView !== 'register' &&
        currentView !== 'forgot_password' &&
        currentView !== 'reset_password' && (
        <Footer
          onNavigate={(view) => {
            if (view === 'library' && !currentUser) {
              setAuthPromptFeature(language === 'id' ? 'Koleksi Pembaca' : 'Reader Library');
              setIsAuthPromptOpen(true);
              return;
            }
            window.location.hash = '';
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          language={language}
        />
      )}
    </div>
  );
}
