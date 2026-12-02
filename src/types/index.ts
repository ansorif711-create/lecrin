export type UserRole = 'admin' | 'writer' | 'reader';
export type UserStatus = 'active' | 'pending' | 'rejected' | 'suspended';

export interface User {
  id: string;
  authorId?: string;
  name: string;
  username: string;
  email: string;
  password?: string;
  passwordHash?: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  createdAt: string;
  lastLogin: string;
  status: UserStatus;
  booksReadCount?: number;
  currentlyReading?: string;
  savedStoriesCount?: number;
  bookmarksCount?: number;
}

// UserAccount alias for backwards compatibility
export type UserAccount = User;

export type BookStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'revision_requested'
  | 'rejected'
  | 'unpublished'
  | 'scheduled';

export interface Chapter {
  id?: string;
  bookId?: string;
  number: number;
  chapterNumber?: number;
  title: string;
  titleId?: string;
  readTime: string;
  content?: string;
  paragraphs: string[];
  paragraphsId?: string[];
  status?: 'draft' | 'published';
  reviewStatus?: 'pending' | 'approved' | 'revision_requested' | 'rejected';
  reviewNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  id: string;
  userId?: string;
  bookId?: string;
  userName: string;
  userHandle: string;
  avatar?: string;
  rating: number;
  date: string;
  content: string;
  chapterReferenced?: string;
  likes: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Story {
  id: string;
  title: string;
  titleId?: string;
  subtitle?: string;
  author: string;
  authorId: string;
  authorBio: string;
  genre: string;
  secondaryGenre?: string;
  tags?: string[];
  primaryCategory:
    | 'Romance'
    | 'Coming of Age'
    | 'Friendship'
    | 'School Life'
    | 'Slice of Life'
    | 'Drama'
    | 'Mystery'
    | 'Fantasy';
  moods: string[];
  description: string;
  descriptionId?: string;
  synopsis?: string;
  synopsisId?: string;
  coverImage: string;
  cover?: string;
  spineColor?: string;
  accentColor?: string;
  readTime: string;
  publishedYear: string;
  publicationDate?: string;
  status?: BookStatus;
  featured?: boolean;
  trending?: boolean;
  editorsPick?: boolean;
  sweetAndSlow?: boolean;
  lateNight?: boolean;
  schoolDays?: boolean;
  rating: number;
  ratingCount: number;
  featuredQuote: string;
  featuredQuoteId?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  reviewNote?: string;
  chapters: Chapter[];
  reviews: Review[];
  totalReads?: number;
  completionRate?: number;
}

// Book alias for Story
export type Book = Story;

export interface Bookmark {
  id: string;
  userId?: string;
  storyId: string;
  bookId?: string;
  chapterNumber: number;
  chapterId?: string;
  chapterTitle: string;
  timestamp: string;
  passageSnippet?: string;
  position?: number;
  createdAt?: string;
}

export interface Highlight {
  id: string;
  userId?: string;
  storyId: string;
  storyTitle: string;
  chapterNumber: number;
  text: string;
  note?: string;
  color: 'rose' | 'amber' | 'sepia';
  createdAt: string;
}

export interface PrivateNote {
  id: string;
  userId: string;
  storyId: string;
  storyTitle: string;
  chapterNumber: number;
  chapterTitle?: string;
  title?: string;
  content: string;
  passageSnippet?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReadingProgress {
  id?: string;
  userId?: string;
  storyId: string;
  bookId?: string;
  chapterId?: string;
  currentChapter: number;
  percentage: number;
  progress?: number;
  lastPosition?: number;
  lastReadDate: string;
  lastReadAt?: string;
  completed?: boolean;
  completedAt?: string;
}

export interface LibraryItem {
  id: string;
  userId: string;
  bookId: string;
  type: 'saved' | 'finished' | 'reading';
  createdAt: string;
  completedAt?: string;
}

export interface Follow {
  id: string;
  userId: string;
  authorId: string;
  createdAt: string;
}

export interface Author {
  id: string;
  name: string;
  bio: string;
  location: string;
  avatar?: string;
  followers: number;
  isFollowed?: boolean;
  storiesCount: number;
  notableQuote: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'new_chapter' | 'new_story' | 'reading_reminder' | 'community' | 'story_update';
  read: boolean;
  createdAt: string;
  storyId?: string;
  authorId?: string;
}

export interface ReadingGoal {
  id: string;
  userId: string;
  year: number;
  target: number;
  completed: number;
  createdAt: string;
}

export interface ReadingStreak {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string;
}

export interface ActivityItem {
  id: string;
  type: 'register' | 'publish' | 'complete' | 'save' | 'chapter';
  title: string;
  username: string;
  timestamp: string;
  detail?: string;
}

export interface PasswordResetToken {
  token: string;
  email: string;
  expiresAt: number;
  used: boolean;
  createdAt: number;
}

export type ViewMode =
  | 'home'
  | 'discover'
  | 'genre'
  | 'reader'
  | 'library'
  | 'community'
  | 'author'
  | 'writer_dashboard'
  | 'profile'
  | 'admin'
  | 'login'
  | 'register'
  | 'forgot_password'
  | 'reset_password'
  | 'book_detail'
  | 'not_found';
