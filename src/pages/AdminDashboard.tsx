import React, { useState, useEffect, useMemo } from 'react';
import { Story, User, BookStatus, ReadingProgress } from '../types';
import { useAuth } from '../context/AuthContext';
import { GENRE_OPTIONS } from '../components/StoryFormPanel';
import { ChapterManagementPanel } from '../components/ChapterManagementPanel';
import { StoryPreviewModal } from '../components/StoryPreviewModal';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Eye,
  Trash2,
  CheckCircle2,
  Star,
  Bell,
  TrendingUp,
  RotateCcw,
  XCircle,
} from 'lucide-react';

interface AdminDashboardProps {
  stories: Story[];
  readingProgress?: Record<string, ReadingProgress>;
  savedStoryIds?: Set<string>;
  onAddStory: (newStory: Story) => void;
  onUpdateStory: (updatedStory: Story) => void;
  onDeleteStory: (storyId: string) => void;
  onReadStory: (story: Story) => void;
  onPreviewAsReader?: (story: Story) => void;
  onReturnToReader: () => void;
  onSignOut: () => void;
  language: 'en' | 'id';
  cloudConnected?: boolean;
  cloudUserEmail?: string;
  cloudSyncing?: boolean;
  cloudStatus?: { type: 'success' | 'error' | 'warning'; text: string } | null;
  onDismissCloudStatus?: () => void;
  onConnectCloudSync?: () => void;
  onManualCloudSync?: () => void;
  onPublishNotification?: (notification: { title: string; message: string; type: any; storyId?: string }) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stories,
  readingProgress,
  savedStoryIds,
  onAddStory,
  onUpdateStory,
  onDeleteStory,
  onReadStory,
  onPreviewAsReader,
  onReturnToReader,
  onSignOut,
  language,
  cloudConnected = false,
  cloudUserEmail,
  cloudSyncing = false,
  cloudStatus = null,
  onDismissCloudStatus,
  onConnectCloudSync,
  onManualCloudSync,
  onPublishNotification,
}) => {
  const isIndo = language === 'id';
  const {
    currentUser,
    allUsers,
    activities,
    suspendUser,
    reactivateUser,
    approveUser,
    rejectUser,
    addActivity,
  } = useAuth();

  // Sidebar navigation tabs
  const [activeSection, setActiveSection] = useState<
    'overview' | 'books' | 'chapters' | 'readers' | 'activity' | 'analytics' | 'notifications' | 'settings'
  >('overview');

  // Platform Notification broadcast state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState<'new_story' | 'new_chapter' | 'reading_reminder' | 'story_update'>('new_story');
  const [notifStoryId, setNotifStoryId] = useState(stories[0]?.id || '');

  // Book Management & Review States
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [bookStatusFilter, setBookStatusFilter] = useState<'all' | BookStatus>('all');
  const [bookGenreFilter, setBookGenreFilter] = useState<string>('all');
  const [storyReviewTarget, setStoryReviewTarget] = useState<{
    story: Story;
    decision: 'revision_requested' | 'rejected';
  } | null>(null);
  const [storyReviewNote, setStoryReviewNote] = useState('');

  // Reader & Writer Account Management States
  const [readerSearchQuery, setReaderSearchQuery] = useState('');
  const [accountRoleFilter, setAccountRoleFilter] = useState<'all' | 'pending_writers' | 'reader' | 'writer'>('all');
  const [selectedReader, setSelectedReader] = useState<User | null>(null);
  const [suspendTargetUser, setSuspendTargetUser] = useState<User | null>(null);

  // In-Dashboard Preview Modal state (keeps admin strictly inside admin dashboard)
  const [adminPreviewStory, setAdminPreviewStory] = useState<Story | null>(null);

  // Success message banner
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [deleteTargetStory, setDeleteTargetStory] = useState<Story | null>(null);
  const [broadcastError, setBroadcastError] = useState<string | null>(null);

  // Persistent Settings state
  const [platformTitle, setPlatformTitle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('lecrin_admin_settings');
      return saved ? (JSON.parse(saved).platformTitle || "L’ÉCRIN EDITIONS") : "L’ÉCRIN EDITIONS";
    } catch {
      return "L’ÉCRIN EDITIONS";
    }
  });
  const [allowPublicRegistrations, setAllowPublicRegistrations] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('lecrin_admin_settings');
      return saved ? (JSON.parse(saved).allowPublicRegistrations ?? true) : true;
    } catch {
      return true;
    }
  });
  const [autoPublishReviews, setAutoPublishReviews] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('lecrin_admin_settings');
      return saved ? (JSON.parse(saved).autoPublishReviews ?? true) : true;
    } catch {
      return true;
    }
  });

  const showBanner = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  // Admin Review Decision on Story: Approve, Request Revision, or Reject
  const handleStoryReviewDecision = (
    story: Story,
    decision: 'published' | 'revision_requested' | 'rejected',
    note?: string
  ) => {
    const updatedChapters =
      decision === 'published'
        ? story.chapters.map((ch) => ({ ...ch, reviewStatus: 'approved' as const }))
        : story.chapters;

    const updated: Story = {
      ...story,
      status: decision,
      reviewNote: decision === 'published' ? undefined : note,
      chapters: updatedChapters,
      updatedAt: 'Just now',
    };
    onUpdateStory(updated);

    const bookTitle = story.titleId || story.title;
    if (decision === 'published') {
      addActivity({
        type: 'publish',
        title: 'Admin menyetujui & menerbitkan novel',
        username: currentUser?.username || 'admin',
        timestamp: 'Baru saja',
        detail: `Menyetujui «${bookTitle}» oleh ${story.author}`,
      });
      showBanner(
        isIndo
          ? `«${bookTitle}» disetujui dan kini Diterbitkan untuk pembaca.`
          : `"${story.title}" approved and Published.`
      );
    } else if (decision === 'revision_requested') {
      addActivity({
        type: 'chapter',
        title: 'Admin meminta revisi naskah',
        username: currentUser?.username || 'admin',
        timestamp: 'Baru saja',
        detail: `Meminta revisi «${bookTitle}»`,
      });
      showBanner(
        isIndo
          ? `Permintaan revisi dikirim untuk «${bookTitle}».`
          : `Revision requested for "${story.title}".`
      );
    } else {
      addActivity({
        type: 'chapter',
        title: 'Admin menolak pengajuan naskah',
        username: currentUser?.username || 'admin',
        timestamp: 'Baru saja',
        detail: `Menolak «${bookTitle}»`,
      });
      showBanner(
        isIndo
          ? `Pengajuan «${bookTitle}» ditolak.`
          : `"${story.title}" rejected.`
      );
    }
  };

  // Admin Review Decision on Individual Chapter
  const handleReviewChapter = (
    storyId: string,
    chapterIdx: number,
    decision: 'approved' | 'revision_requested' | 'rejected',
    note?: string
  ) => {
    const targetStory = stories.find((s) => s.id === storyId);
    if (!targetStory) return;

    const updatedChapters = targetStory.chapters.map((ch, idx) => {
      if (idx !== chapterIdx) return ch;
      return {
        ...ch,
        reviewStatus: decision,
        reviewNote: decision === 'approved' ? undefined : note,
      };
    });

    onUpdateStory({
      ...targetStory,
      chapters: updatedChapters,
      updatedAt: 'Just now',
    });

    showBanner(
      decision === 'approved'
        ? isIndo
          ? `Bab ${chapterIdx + 1} disetujui.`
          : `Chapter ${chapterIdx + 1} approved.`
        : decision === 'revision_requested'
        ? isIndo
          ? `Permintaan revisi dikirim untuk Bab ${chapterIdx + 1}.`
          : `Revision requested for Chapter ${chapterIdx + 1}.`
        : isIndo
        ? `Bab ${chapterIdx + 1} ditolak.`
        : `Chapter ${chapterIdx + 1} rejected.`
    );
  };

  // Toggle Featured Status
  const handleToggleFeatured = (story: Story) => {
    const nextFeatured = story.featured === false;
    onUpdateStory({
      ...story,
      featured: nextFeatured,
      updatedAt: 'Just now',
    });
    showBanner(
      nextFeatured
        ? isIndo
          ? `«${story.titleId || story.title}» ditandai sebagai Featured.`
          : `"${story.title}" marked as Featured.`
        : isIndo
        ? `«${story.titleId || story.title}» dihapus dari daftar Featured.`
        : `"${story.title}" removed from Featured.`
    );
  };

  // Toggle Publish / Unpublish
  const handleTogglePublish = (story: Story) => {
    const nextStatus: BookStatus = story.status === 'published' ? 'unpublished' : 'published';
    const updated: Story = { ...story, status: nextStatus, updatedAt: 'Just now' };
    onUpdateStory(updated);
    showBanner(
      nextStatus === 'published'
        ? (isIndo ? `«${story.titleId || story.title}» kini Diterbitkan.` : `"${story.title}" is now Published.`)
        : (isIndo ? `«${story.titleId || story.title}» kini Tidak Diterbitkan (Unpublished).` : `"${story.title}" Unpublished.`)
    );
  };

  // Delete Book with Confirmation
  const handleDeleteBookWithConfirm = (story: Story) => {
    setDeleteTargetStory(story);
  };

  const confirmDeleteBook = () => {
    if (!deleteTargetStory) return;
    const bookTitle = deleteTargetStory.titleId || deleteTargetStory.title;
    onDeleteStory(deleteTargetStory.id);
    showBanner(isIndo ? `Novel «${bookTitle}» berhasil dihapus.` : `Book "${deleteTargetStory.title}" deleted.`);
    setDeleteTargetStory(null);
  };

  // Filtered stories for Books Table
  const filteredStories = stories.filter((s) => {
    const q = bookSearchQuery.toLowerCase();
    const matchesQuery =
      s.title.toLowerCase().includes(q) ||
      (s.titleId && s.titleId.toLowerCase().includes(q)) ||
      s.author.toLowerCase().includes(q);

    const matchesStatus =
      bookStatusFilter === 'all' || (s.status || 'published') === bookStatusFilter;

    const matchesGenre =
      bookGenreFilter === 'all' || s.primaryCategory === bookGenreFilter;

    return matchesQuery && matchesStatus && matchesGenre;
  });

  // Readers & Writers
  const readerAccounts = allUsers.filter((u) => u.role === 'reader');
  const writerAccounts = allUsers.filter((u) => u.role === 'writer');
  const pendingWriterAccounts = writerAccounts.filter((u) => u.status === 'pending');
  const memberAccounts = allUsers.filter((u) => u.role === 'reader' || u.role === 'writer');
  const filteredReaders = memberAccounts.filter((r) => {
    const matchesRole =
      accountRoleFilter === 'all'
        ? true
        : accountRoleFilter === 'pending_writers'
        ? r.role === 'writer' && r.status === 'pending'
        : r.role === accountRoleFilter;
    const q = readerSearchQuery.toLowerCase();
    const matchesQuery =
      r.name.toLowerCase().includes(q) ||
      r.username.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  // Real-time synchronization
  const [realtimeClock, setRealtimeClock] = useState<number>(Date.now());

  useEffect(() => {
    // Listen for storage events across tabs or local mutations
    const handleStorage = (e: StorageEvent) => {
      if (e.key?.startsWith('lecrin_')) {
        setRealtimeClock(Date.now());
      }
    };
    window.addEventListener('storage', handleStorage);
    // Subtle background sync every 5 seconds to ensure fresh data
    const timer = setInterval(() => {
      setRealtimeClock(Date.now());
    }, 5000);

    return () => {
      window.removeEventListener('storage', handleStorage);
      clearInterval(timer);
    };
  }, []);

  // Actual reading progress from props or localStorage
  const activeReadingProgress = useMemo(() => {
    if (readingProgress && Object.keys(readingProgress).length > 0) {
      return readingProgress;
    }
    try {
      const stored = localStorage.getItem('lecrin_reading_progress');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {};
  }, [readingProgress, realtimeClock]);

  // Calculate Overview Metrics dynamically from real data without static/dummy numbers
  const totalPublishedStories = stories.filter((s) => (s.status || 'published') === 'published').length;
  const totalPendingReviewStories = stories.filter((s) => s.status === 'pending_review').length;
  const totalReadersCount = readerAccounts.length;

  // Active readers based on active status and actual recent login session
  const activeReadersCount = useMemo(() => {
    return readerAccounts.filter((r) => {
      if (r.status === 'suspended') return false;
      const ll = (r.lastLogin || '').toLowerCase();
      const isCurrentlyLoggedIn = currentUser?.id === r.id;
      return (
        isCurrentlyLoggedIn ||
        ll.includes('baru saja') ||
        ll.includes('aktif') ||
        ll.includes('menit') ||
        ll.includes('jam') ||
        ll.includes('hari ini') ||
        ll.includes('today')
      );
    }).length;
  }, [readerAccounts, currentUser, realtimeClock]);

  // Total Reads (Chapters opened / reading events) calculated from actual reading progress + activities
  const totalReads = useMemo(() => {
    const chaptersFromProgress = Object.values(activeReadingProgress).reduce(
      (sum: number, p: any) => sum + (Number(p?.currentChapter) || 1),
      0
    );
    const readingActs = activities.filter(
      (a) => a.type === 'chapter' || a.type === 'complete' || a.type === 'save'
    ).length;
    const completedByReaders = readerAccounts.reduce(
      (sum, r) => sum + (r.booksReadCount || 0),
      0
    );
    return Math.max(chaptersFromProgress + readingActs, completedByReaders, activities.length);
  }, [activeReadingProgress, activities, readerAccounts, realtimeClock]);

  // New readers joined recently (e.g. 'Hari ini', 'Baru saja', or current year/month)
  const newReadersCount = useMemo(() => {
    return readerAccounts.filter((r) => {
      const c = (r.createdAt || '').toLowerCase();
      return (
        c.includes('hari ini') ||
        c.includes('baru saja') ||
        c.includes('today') ||
        c.includes('just now') ||
        c.includes('2026')
      );
    }).length;
  }, [readerAccounts, realtimeClock]);

  // Total stories read (completed)
  const totalStoriesRead = useMemo(() => {
    const fromProgress = Object.values(activeReadingProgress).filter(
      (p: any) => (p?.percentage || 0) >= 100
    ).length;
    const fromReaders = readerAccounts.reduce(
      (sum, r) => sum + (r.booksReadCount || 0),
      0
    );
    return Math.max(fromProgress, fromReaders);
  }, [activeReadingProgress, readerAccounts]);

  // Popular genres computed dynamically from catalog stories
  const popularGenres = useMemo(() => {
    const genreMap: Record<string, number> = {};
    stories.forEach((s) => {
      if (s.primaryCategory) {
        genreMap[s.primaryCategory] = (genreMap[s.primaryCategory] || 0) + 1;
      }
    });
    const totalStoriesWithGenre = Object.values(genreMap).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(genreMap)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.min(100, Math.round((count / totalStoriesWithGenre) * 100)),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [stories]);

  // Most-read stories sorted dynamically by reviews, rating count, and rating
  const mostReadStories = useMemo(() => {
    return [...stories]
      .sort((a, b) => {
        const scoreB = (b.reviews?.length || 0) * 2 + (b.ratingCount || 0) + b.rating;
        const scoreA = (a.reviews?.length || 0) * 2 + (a.ratingCount || 0) + a.rating;
        return scoreB - scoreA;
      })
      .slice(0, 5);
  }, [stories]);

  // Overall Catalog Averages for Story Analytics
  const avgCatalogRating = useMemo(() => {
    if (stories.length === 0) return 0;
    const sum = stories.reduce((acc, s) => acc + (s.rating || 5.0), 0);
    return Number((sum / stories.length).toFixed(1));
  }, [stories]);

  const totalCatalogReviews = useMemo(() => {
    return stories.reduce((acc, s) => acc + (s.reviews?.length || 0), 0);
  }, [stories]);

  const totalCatalogChapters = useMemo(() => {
    return stories.reduce((acc, s) => acc + (s.chapters?.length || 0), 0);
  }, [stories]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] flex flex-col md:flex-row font-sans selection:bg-[#E8DFD0]">
      {/* ========================================================================= */}
      {/* 22. ADMIN SIDEBAR */}
      {/* ========================================================================= */}
      <aside className="w-full md:w-64 bg-[#1C1917] text-[#FAF7F2] border-r border-[#2E2825] flex flex-col justify-between shrink-0 shadow-lg">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-[#2E2825]">
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A880] block font-mono">
              EDITORIAL PLATFORM
            </span>
            <h2 className="font-serif text-2xl font-light tracking-[0.16em] uppercase text-white mt-1">
              L'ÉCRIN <span className="text-[#C5A880] font-sans text-sm font-semibold">ADMIN</span>
            </h2>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#2E2825]/60 text-xs text-[#A6998E]">
              <span className="w-2 h-2 rounded-full bg-[#4EBA86]" />
              <span className="truncate">{currentUser?.name || 'Administrator'}</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 text-xs uppercase tracking-[0.18em] font-medium text-[#A6998E]">
            <button
              onClick={() => setActiveSection('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'overview'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveSection('books')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'books'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4" />
                <span>Books</span>
              </div>
              <span className="text-[10px] bg-[#2E2825] px-1.5 py-0.5 rounded-full text-[#C5A880]">
                {stories.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('chapters')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'chapters'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Chapters</span>
            </button>

            <button
              onClick={() => setActiveSection('readers')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'readers'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Readers & Writers</span>
              </div>
              <div className="flex items-center gap-1">
                {pendingWriterAccounts.length > 0 && (
                  <span className="text-[10px] bg-[#D97706] text-white px-1.5 py-0.5 rounded-full font-bold">
                    {pendingWriterAccounts.length} ACC
                  </span>
                )}
                <span className="text-[10px] bg-[#1E3A2F] text-[#4EBA86] px-1.5 py-0.5 rounded-full">
                  {memberAccounts.length}
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveSection('activity')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'activity'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Reading Activity</span>
            </button>

            <button
              onClick={() => setActiveSection('analytics')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'analytics'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Story Analytics</span>
            </button>

            <button
              onClick={() => setActiveSection('notifications')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'notifications'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Broadcasts</span>
            </button>

            <button
              onClick={() => setActiveSection('settings')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'settings'
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer: Sign Out */}
        <div className="p-4 border-t border-[#2E2825]">
          <button
            onClick={onSignOut}
            className="w-full py-2.5 px-3 hover:bg-[#2A2421] text-[#A6998E] hover:text-red-400 text-xs uppercase tracking-wider font-medium flex items-center justify-center gap-2 rounded-xs transition-colors cursor-pointer border border-[#2E2825]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MAIN ADMIN CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Minimal Admin Header Bar */}
        <header className="bg-[#FAF7F2] border-b border-[#E8DFD0] px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#8C7E78] font-mono">
              CONSOL · {activeSection.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            {cloudConnected ? (
              <button
                type="button"
                onClick={onManualCloudSync}
                disabled={cloudSyncing}
                className="px-3 py-2 border border-[#3D5A45]/30 bg-[#3D5A45]/10 text-[#3D5A45] text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#3D5A45]/15 transition-colors"
                title={cloudUserEmail}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#3D5A45]" />
                <span>{cloudSyncing ? (isIndo ? 'Menyinkronkan...' : 'Syncing...') : (isIndo ? 'Cloud Aktif' : 'Cloud Synced')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onConnectCloudSync}
                disabled={cloudSyncing}
                className="relative z-10 px-3 py-2 bg-[#23201E] hover:bg-[#383330] active:scale-[0.98] disabled:opacity-60 text-[#FAF7F2] text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <span>{cloudSyncing ? (isIndo ? 'Menghubungkan...' : 'Connecting...') : (isIndo ? 'Hubungkan Sync Cloud' : 'Enable Cloud Sync')}</span>
              </button>
            )}

            <button
              onClick={() => {
                setBookStatusFilter('pending_review');
                setActiveSection('books');
              }}
              className="px-4 py-2 border border-[#D5C9B8] hover:border-[#8C3B45] text-[#23201E] hover:text-[#8C3B45] text-xs uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer bg-white"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C3B45]" />
              <span>Review Queue ({totalPendingReviewStories})</span>
            </button>
          </div>
        </header>

        {/* Cloud Sync Status Banner */}
        {cloudStatus && (
          <div
            className={`px-8 py-3 border-b flex items-center justify-between gap-4 text-xs font-medium ${
              cloudStatus.type === 'success'
                ? 'bg-[#1C3B2B] text-[#E0F3EA] border-[#2C5741]'
                : cloudStatus.type === 'warning'
                  ? 'bg-[#5B4112] text-[#FDF2DC] border-[#825F1C]'
                  : 'bg-[#5A1D24] text-[#FBE8EA] border-[#822B35]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {cloudStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4EBA86]" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0 text-[#F5B0B8]" />
              )}
              <span>{cloudStatus.text}</span>
            </div>
            {onDismissCloudStatus && (
              <button
                type="button"
                onClick={onDismissCloudStatus}
                className="text-xs opacity-75 hover:opacity-100 cursor-pointer shrink-0"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Global Notification Banner */}
        {successBanner && (
          <div className="bg-[#1C3B2B] text-[#E0F3EA] border-b border-[#2C5741] px-8 py-3 flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#4EBA86]" />
              <span>{successBanner}</span>
            </div>
            <button onClick={() => setSuccessBanner(null)} className="text-xs opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        <div className="p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* ========================================================================= */}
          {/* 7. ADMIN DASHBOARD OVERVIEW */}
          {/* ========================================================================= */}
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  EDITORIAL PLATFORM MANAGEMENT
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl text-[#23201E] font-light">
                  L'ÉCRIN ADMIN
                </h1>
                <p className="text-sm text-[#73665F] font-serif italic mt-1">
                  Manage stories, readers, and the reading experience.
                </p>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Stories</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalPublishedStories}
                  </span>
                  <span className="text-[10px] text-[#4EBA86] mt-1 block">Published</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Readers</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalReadersCount}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Registered</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Active Readers</span>
                  <span className="font-serif text-3xl text-[#2C6E49] font-light block mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#4EBA86] animate-pulse" />
                    {activeReadersCount}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Active now</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Total Reads</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalReads}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Chapters opened</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">New Readers</span>
                  <span className="font-serif text-3xl text-[#8C3B45] font-light block mt-1">
                    +{newReadersCount}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">This term</span>
                </div>
              </div>

              {/* 17. RECENT ACTIVITY FEED & QUICK SHORTCUTS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Activity Feed (2 cols) */}
                <div className="lg:col-span-2 bg-white border border-[#E8DFD0] p-6 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD0] mb-4">
                    <h3 className="font-serif text-lg font-medium text-[#23201E]">
                      Recent Activity
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
                      Platform events
                    </span>
                  </div>

                  <div className="space-y-4">
                    {activities.slice(0, 7).map((act) => (
                      <div
                        key={act.id}
                        className="flex items-start justify-between gap-4 pb-3 border-b border-black/5 last:border-0"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-[#8C3B45] mt-1.5 shrink-0" />
                          <div>
                            <p className="text-xs font-medium text-[#23201E]">
                              {act.title}
                            </p>
                            <p className="text-[11px] text-[#73665F] font-mono mt-0.5">
                              @{act.username} {act.detail ? `· ${act.detail}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#8C7E78] font-mono shrink-0">
                          {act.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Editorial Shortcuts (1 col) */}
                <div className="space-y-6">
                  <div className="bg-[#F2ECE1] border border-[#DFD5C4] p-6">
                    <h4 className="font-serif text-base font-semibold text-[#23201E] mb-2">
                      Editorial Review Queue
                    </h4>
                    <p className="text-xs text-[#73665F] font-light leading-relaxed mb-4">
                      {totalPendingReviewStories > 0
                        ? `${totalPendingReviewStories} writer submissions await your review, approval, revision request, or rejection.`
                        : 'Review writer submissions, inspect chapters, approve publications, or request manuscript revisions.'}
                    </p>
                    <button
                      onClick={() => setActiveSection('books')}
                      className="w-full py-2.5 bg-[#23201E] hover:bg-[#38312D] text-white text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Review Stories</span>
                    </button>
                  </div>

                  <div className="bg-white border border-[#E8DFD0] p-6">
                    <h4 className="font-serif text-base font-semibold text-[#23201E] mb-2">
                      Registered Readers & Writers
                    </h4>
                    <p className="text-xs text-[#73665F] font-light leading-relaxed mb-4">
                      {pendingWriterAccounts.length > 0
                        ? isIndo
                          ? `${pendingWriterAccounts.length} pengajuan penulis baru menunggu ACC Admin. Total ${readerAccounts.length} pembaca & ${writerAccounts.length} penulis.`
                          : `${pendingWriterAccounts.length} new writer registrations await Admin ACC. ${readerAccounts.length} readers & ${writerAccounts.length} writers registered.`
                        : `${readerAccounts.length} readers and ${writerAccounts.length} writers are registered on the platform. Monitor accounts and manage access.`}
                    </p>
                    <button
                      onClick={() => {
                        if (pendingWriterAccounts.length > 0) {
                          setAccountRoleFilter('pending_writers');
                        }
                        setActiveSection('readers');
                      }}
                      className="w-full py-2 border border-[#D5C9B8] hover:border-[#8C3B45] text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer text-[#23201E] hover:text-[#8C3B45]"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {pendingWriterAccounts.length > 0
                          ? (isIndo ? `ACC Penulis (${pendingWriterAccounts.length})` : `Review Writers (${pendingWriterAccounts.length})`)
                          : 'Inspect Accounts'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 8, 9, 10, 11: BOOKS REVIEW & ADMINISTRATIVE MANAGEMENT */}
          {/* ========================================================================= */}
          {activeSection === 'books' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DFD0] pb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                    CATALOG REVIEW & MANAGEMENT
                  </span>
                  <h1 className="font-serif text-3xl text-[#23201E] font-light">
                    BOOKS ({stories.length})
                  </h1>
                </div>

                <div className="text-xs text-[#73665F] font-serif italic">
                  {isIndo
                    ? 'Tinjau, setujui, minta revisi, atau tolak naskah yang diajukan penulis.'
                    : 'Review, approve, request revisions, or reject writer-submitted stories.'}
                </div>
              </div>

              {/* Search and Filters Bar */}
              <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 border border-[#E8DFD0]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C7E78] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={bookSearchQuery}
                    onChange={(e) => setBookSearchQuery(e.target.value)}
                    placeholder="Search books by title or author..."
                    className="w-full pl-9 pr-3 py-1.5 border border-[#D5C9B8] text-xs focus:outline-none focus:border-[#8C3B45]"
                  />
                </div>

                <div className="flex gap-2">
                  <select
                    value={bookStatusFilter}
                    onChange={(e) => setBookStatusFilter(e.target.value as any)}
                    className="border border-[#D5C9B8] px-3 py-1.5 text-xs bg-white focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="published">Published</option>
                    <option value="revision_requested">Revision Requested</option>
                    <option value="rejected">Rejected</option>
                    <option value="draft">Draft</option>
                    <option value="unpublished">Unpublished</option>
                  </select>

                  <select
                    value={bookGenreFilter}
                    onChange={(e) => setBookGenreFilter(e.target.value)}
                    className="border border-[#D5C9B8] px-3 py-1.5 text-xs bg-white focus:outline-none"
                  >
                    <option value="all">All Genres</option>
                    {GENRE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 23. ADMIN BOOK REVIEW & MANAGEMENT TABLE */}
              <div className="bg-white border border-[#E8DFD0] overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8DFD0] bg-[#F7F3ED] text-[10px] uppercase tracking-wider text-[#73665F]">
                        <th className="py-3 px-4 font-semibold">Book</th>
                        <th className="py-3 px-4 font-semibold">Writer</th>
                        <th className="py-3 px-4 font-semibold">Genre</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Featured</th>
                        <th className="py-3 px-4 font-semibold">Updated</th>
                        <th className="py-3 px-4 font-semibold text-right">Review & Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DFD0]">
                      {filteredStories.map((story) => {
                        const status = story.status || 'published';
                        const isFeatured = story.featured !== false;

                        return (
                          <tr key={story.id} className="hover:bg-[#FAF7F2] transition-colors">
                            {/* Book Cover + Title */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={story.coverImage}
                                  alt={story.title}
                                  className="w-10 h-14 object-cover border border-[#D5C9B8] shrink-0"
                                />
                                <div>
                                  <span className="font-serif font-medium text-sm text-[#23201E] block line-clamp-1">
                                    {story.title}
                                  </span>
                                  {story.titleId && (
                                    <span className="text-[11px] text-[#73665F] font-serif italic block line-clamp-1">
                                      {story.titleId}
                                    </span>
                                  )}
                                  <span className="text-[10px] text-[#8C7E78] font-mono">
                                    {story.chapters.length} chapters
                                  </span>
                                  {story.reviewNote && (
                                    <span className="text-[11px] text-[#8C3B45] block mt-0.5">
                                      Note: {story.reviewNote}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Author / Writer */}
                            <td className="py-3.5 px-4 font-medium text-[#23201E]">
                              {story.author}
                            </td>

                            {/* Genre */}
                            <td className="py-3.5 px-4">
                              <span className="inline-block px-2 py-0.5 bg-[#F2ECE1] text-[10px] font-mono text-[#73665F]">
                                {story.primaryCategory}
                              </span>
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-full ${
                                  status === 'published'
                                    ? 'bg-[#E0F3EA] text-[#1E3A2F]'
                                    : status === 'pending_review'
                                    ? 'bg-[#E8DFD0] text-[#5B4B3A]'
                                    : status === 'revision_requested' || status === 'draft'
                                    ? 'bg-[#FEF3C7] text-[#92400E]'
                                    : status === 'rejected'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-[#F3F4F6] text-[#4B5563]'
                                }`}
                              >
                                {status.replace('_', ' ')}
                              </span>
                            </td>

                            {/* Featured Toggle */}
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(story)}
                                className="cursor-pointer"
                                title="Toggle Featured"
                              >
                                {isFeatured ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8C3B45] uppercase tracking-wider">
                                    <Star className="w-3 h-3 fill-[#8C3B45]" />
                                    Featured
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-[#8C7E78] hover:text-[#23201E] font-mono">—</span>
                                )}
                              </button>
                            </td>

                            {/* Updated */}
                            <td className="py-3.5 px-4 text-[#73665F] font-mono">
                              {story.updatedAt || 'Recent'}
                            </td>

                            {/* Review & Administrative Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setAdminPreviewStory(story)}
                                  className="p-1.5 hover:text-[#8C3B45] text-[#73665F] cursor-pointer"
                                  title={isIndo ? 'Pratinjau & Tinjau Cerita' : 'Preview & Review Story'}
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                {status !== 'published' && (
                                  <button
                                    onClick={() => handleStoryReviewDecision(story, 'published')}
                                    className="p-1.5 text-[#2C6E49] hover:bg-[#E0F3EA] cursor-pointer rounded-xs"
                                    title={isIndo ? 'Setujui & Terbitkan' : 'Approve & Publish'}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setStoryReviewTarget({ story, decision: 'revision_requested' });
                                    setStoryReviewNote(story.reviewNote || '');
                                  }}
                                  className="p-1.5 text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer rounded-xs"
                                  title={isIndo ? 'Minta Revisi' : 'Request Revision'}
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setStoryReviewTarget({ story, decision: 'rejected' });
                                    setStoryReviewNote(story.reviewNote || '');
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 cursor-pointer rounded-xs"
                                  title={isIndo ? 'Tolak Pengajuan' : 'Reject Story'}
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleTogglePublish(story)}
                                  className="px-2 py-1 hover:text-[#8C3B45] text-[#73665F] text-[10px] uppercase font-mono tracking-wider cursor-pointer"
                                  title="Toggle Publish / Unpublish"
                                >
                                  {status === 'published' ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                  onClick={() => handleDeleteBookWithConfirm(story)}
                                  className="p-1.5 hover:text-red-600 text-[#8C7E78] cursor-pointer"
                                  title="Delete book"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 10. CHAPTER REVIEW & MANAGEMENT SECTION */}
          {/* ========================================================================= */}
          {activeSection === 'chapters' && (
            <ChapterManagementPanel
              mode="admin_review"
              stories={stories}
              onUpdateStory={onUpdateStory}
              onReviewChapter={handleReviewChapter}
              onPreviewStory={(s) => setAdminPreviewStory(s)}
              onBanner={showBanner}
              language={language}
            />
          )}

          {/* ========================================================================= */}
          {/* 13, 14, 15: READERS & ACCOUNT MANAGEMENT */}
          {/* ========================================================================= */}
          {activeSection === 'readers' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DFD0] pb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                    READER & WRITER ACCOUNTS
                  </span>
                  <h1 className="font-serif text-3xl text-[#23201E] font-light">
                    ACCOUNTS ({filteredReaders.length})
                  </h1>
                </div>

                {/* Role Filter & Search */}
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <select
                    value={accountRoleFilter}
                    onChange={(e) => setAccountRoleFilter(e.target.value as 'all' | 'pending_writers' | 'reader' | 'writer')}
                    className="border border-[#D5C9B8] bg-white px-3 py-1.5 text-xs text-[#23201E] focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Roles ({memberAccounts.length})</option>
                    <option value="pending_writers">
                      {isIndo ? `Menunggu ACC Penulis (${pendingWriterAccounts.length})` : `Pending Writer ACC (${pendingWriterAccounts.length})`}
                    </option>
                    <option value="writer">Penulis / Writers ({writerAccounts.length})</option>
                    <option value="reader">Pembaca / Readers ({readerAccounts.length})</option>
                  </select>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#8C7E78] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={readerSearchQuery}
                      onChange={(e) => setReaderSearchQuery(e.target.value)}
                      placeholder="Search username or email..."
                      className="w-full pl-9 pr-3 py-1.5 border border-[#D5C9B8] text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {pendingWriterAccounts.length > 0 && (
                <div className="p-4 bg-[#FDF5E6] border border-[#E5D3A3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#6B4E16]">
                    <span className="font-semibold block">
                      {isIndo
                        ? `${pendingWriterAccounts.length} pendaftaran akun Penulis menunggu persetujuan (ACC) Anda`
                        : `${pendingWriterAccounts.length} new Writer registrations await your Admin approval`}
                    </span>
                    <span className="text-[11px] opacity-85">
                      {isIndo
                        ? 'Penulis baru tidak dapat masuk ke Writer Studio sebelum Anda menekan tombol Setujui (ACC).'
                        : 'New writers cannot access Writer Studio until you click Approve (ACC).'}
                    </span>
                  </div>
                  {accountRoleFilter !== 'pending_writers' && (
                    <button
                      type="button"
                      onClick={() => setAccountRoleFilter('pending_writers')}
                      className="px-3 py-1.5 bg-[#8C3B45] text-white text-[11px] uppercase tracking-wider font-semibold cursor-pointer shrink-0"
                    >
                      {isIndo ? 'Tampilkan Menunggu ACC' : 'Filter Pending ACC'}
                    </button>
                  )}
                </div>
              )}

              {/* 24. ADMIN ACCOUNTS TABLE (READERS & WRITERS) */}
              <div className="bg-white border border-[#E8DFD0] overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8DFD0] bg-[#F7F3ED] text-[10px] uppercase tracking-wider text-[#73665F]">
                        <th className="py-3 px-4 font-semibold">Account</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Email</th>
                        <th className="py-3 px-4 font-semibold">Joined</th>
                        <th className="py-3 px-4 font-semibold">Last Login</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DFD0]">
                      {filteredReaders.map((account) => {
                        const isWriter = account.role === 'writer';
                        const writerBooksCount = isWriter
                          ? stories.filter((s) => s.authorId === (account.authorId || account.id)).length
                          : 0;

                        return (
                          <tr key={account.id} className="hover:bg-[#FAF7F2] transition-colors">
                            {/* Account */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={account.avatar}
                                  alt={account.name}
                                  className="w-8 h-8 rounded-full object-cover border border-[#D5C9B8]"
                                />
                                <div>
                                  <span className="font-medium text-xs text-[#23201E] block">
                                    {account.name}
                                  </span>
                                  <span className="text-[10px] text-[#8C7E78] font-mono">
                                    @{account.username}
                                    {isWriter ? ` · ${writerBooksCount} ${writerBooksCount === 1 ? 'buku' : 'buku'}` : ''}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Role */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 text-[10px] uppercase font-semibold rounded-full ${
                                  isWriter
                                    ? 'bg-[#FDF5E6] text-[#8B6B23] border border-[#E5D3A3]'
                                    : 'bg-[#F5F0EA] text-[#5C534E] border border-[#E8DFD0]'
                                }`}
                              >
                                {isWriter ? (isIndo ? 'Penulis' : 'Writer') : (isIndo ? 'Pembaca' : 'Reader')}
                              </span>
                            </td>

                            {/* Email */}
                            <td className="py-3.5 px-4 text-[#73665F] font-mono">
                              {account.email}
                            </td>

                            {/* Joined */}
                            <td className="py-3.5 px-4 text-[#73665F]">
                              {account.createdAt}
                            </td>

                            {/* Last Login */}
                            <td className="py-3.5 px-4 text-[#73665F] font-mono">
                              {account.lastLogin}
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 text-[10px] uppercase font-semibold rounded-full ${
                                  account.status === 'suspended'
                                    ? 'bg-red-100 text-red-700'
                                    : account.status === 'pending'
                                    ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F5D060]'
                                    : account.status === 'rejected'
                                    ? 'bg-[#F3F4F6] text-[#4B5563]'
                                    : 'bg-[#E0F3EA] text-[#1E3A2F]'
                                }`}
                              >
                                {account.status === 'pending'
                                  ? (isIndo ? 'Menunggu ACC' : 'Pending ACC')
                                  : account.status === 'rejected'
                                  ? (isIndo ? 'Ditolak' : 'Rejected')
                                  : account.status || 'active'}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setSelectedReader(account)}
                                  className="px-2.5 py-1 border border-[#D5C9B8] hover:border-[#8C3B45] text-xs text-[#23201E] hover:text-[#8C3B45] transition-colors cursor-pointer"
                                >
                                  View
                                </button>

                                {account.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => {
                                        approveUser(account.id);
                                        showBanner(
                                          isIndo
                                            ? `Akun penulis @${account.username} berhasil di-ACC dan kini aktif.`
                                            : `Writer account @${account.username} approved.`
                                        );
                                      }}
                                      className="px-2.5 py-1 bg-[#1E3A2F] hover:bg-[#2C5741] text-white text-xs font-medium cursor-pointer transition-colors"
                                    >
                                      {isIndo ? 'Setujui (ACC)' : 'Approve'}
                                    </button>
                                    <button
                                      onClick={() => {
                                        rejectUser(account.id);
                                        showBanner(
                                          isIndo
                                            ? `Pengajuan akun @${account.username} ditolak.`
                                            : `Account @${account.username} rejected.`
                                        );
                                      }}
                                      className="px-2 py-1 text-xs text-red-600 hover:underline cursor-pointer"
                                    >
                                      {isIndo ? 'Tolak' : 'Reject'}
                                    </button>
                                  </>
                                ) : account.status === 'rejected' ? (
                                  <button
                                    onClick={() => {
                                      approveUser(account.id);
                                      showBanner(
                                        isIndo
                                          ? `Akun @${account.username} diaktifkan kembali.`
                                          : `Account @${account.username} activated.`
                                      );
                                    }}
                                    className="px-2 py-1 text-xs text-[#2C6E49] hover:underline cursor-pointer"
                                  >
                                    {isIndo ? 'Setujui / Aktifkan' : 'Approve'}
                                  </button>
                                ) : account.status === 'suspended' ? (
                                  <button
                                    onClick={() => {
                                      reactivateUser(account.id);
                                      showBanner(`Account @${account.username} reactivated.`);
                                    }}
                                    className="px-2 py-1 text-xs text-[#2C6E49] hover:underline cursor-pointer"
                                  >
                                    Reactivate
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setSuspendTargetUser(account)}
                                    className="px-2 py-1 text-xs text-red-600 hover:underline cursor-pointer"
                                  >
                                    Suspend
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 16. READING ACTIVITY & ANALYTICS */}
          {/* ========================================================================= */}
          {activeSection === 'activity' && (
            <div className="space-y-8">
              <div className="border-b border-[#E8DFD0] pb-6">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  ENGAGEMENT & LITERARY ANALYTICS
                </span>
                <h1 className="font-serif text-3xl text-[#23201E] font-light">
                  READING ACTIVITY
                </h1>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-5 border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">Total Readers</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {readerAccounts.length}
                  </span>
                </div>
                <div className="bg-white p-5 border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">New Registrations</span>
                  <span className="font-serif text-3xl text-[#8C3B45] font-light block mt-1">
                    +{newReadersCount}
                  </span>
                </div>
                <div className="bg-white p-5 border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">Total Stories Read</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalStoriesRead}
                  </span>
                </div>
                <div className="bg-white p-5 border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">Total Chapters Opened</span>
                  <span className="font-serif text-3xl text-[#2C6E49] font-light block mt-1">
                    {totalReads}
                  </span>
                </div>
              </div>

              {/* Popular Genres & Most-Read Stories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Most-Read Stories */}
                <div className="bg-white p-6 border border-[#E8DFD0]">
                  <h3 className="font-serif text-lg font-medium text-[#23201E] mb-4 pb-2 border-b border-[#E8DFD0]">
                    Most-Read Stories
                  </h3>
                  <div className="space-y-4">
                    {mostReadStories.map((story, i) => (
                      <div key={story.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-[#8C7E78]">0{i + 1}</span>
                          <div>
                            <span className="font-medium text-xs text-[#23201E] block line-clamp-1">
                              {story.title}
                            </span>
                            <span className="text-[10px] text-[#73665F]">
                              {story.author}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-medium text-[#8C3B45]">
                          {(story.rating || 5.0).toFixed(1)} ★
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Most Popular Genres */}
                <div className="bg-white p-6 border border-[#E8DFD0]">
                  <h3 className="font-serif text-lg font-medium text-[#23201E] mb-4 pb-2 border-b border-[#E8DFD0]">
                    Popular Genres
                  </h3>
                  <div className="space-y-3">
                    {popularGenres.map((g) => (
                      <div key={g.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#23201E] font-medium">{g.name}</span>
                          <span className="text-[#8C7E78] font-mono">{g.percent}% ({g.count})</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#F2ECE1] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#8C3B45]"
                            style={{ width: `${g.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STORY ANALYTICS SECTION */}
          {/* ========================================================================= */}
          {activeSection === 'analytics' && (
            <div className="space-y-8">
              <div className="border-b border-[#E8DFD0] pb-6">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  LITERARY CATALOG & ENGAGEMENT METRICS
                </span>
                <h1 className="font-serif text-3xl text-[#23201E] font-light">
                  STORY ANALYTICS
                </h1>
                <p className="text-xs text-[#73665F] font-serif italic mt-1">
                  Real-time metrics calculated dynamically from all published stories, reviews, and reading sessions.
                </p>
              </div>

              {/* 4 Analytics KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-5 border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Average Rating</span>
                  <span className="font-serif text-3xl text-[#8C3B45] font-light block mt-1 flex items-center gap-1.5">
                    <Star className="w-5 h-5 fill-[#8C3B45]" />
                    {avgCatalogRating.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Catalog overall</span>
                </div>

                <div className="bg-white p-5 border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Total Reviews</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalCatalogReviews}
                  </span>
                  <span className="text-[10px] text-[#4EBA86] mt-1 block">Verified reader reviews</span>
                </div>

                <div className="bg-white p-5 border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Total Chapters</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalCatalogChapters}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Across {stories.length} stories</span>
                </div>

                <div className="bg-white p-5 border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Avg Chapters/Story</span>
                  <span className="font-serif text-3xl text-[#2C6E49] font-light block mt-1">
                    {(totalCatalogChapters / Math.max(1, stories.length)).toFixed(1)}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Pacing density</span>
                </div>
              </div>

              {/* Story Performance Breakdown Table */}
              <div className="bg-white border border-[#E8DFD0] overflow-hidden shadow-xs">
                <div className="p-4 border-b border-[#E8DFD0] flex items-center justify-between">
                  <h3 className="font-serif text-base font-medium text-[#23201E]">
                    Story Performance & Reader Engagement
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] font-mono">
                    Dynamic Real-Time Table
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8DFD0] bg-[#F7F3ED] text-[10px] uppercase tracking-wider text-[#73665F]">
                        <th className="py-3 px-4 font-semibold">Story Title</th>
                        <th className="py-3 px-4 font-semibold">Genre</th>
                        <th className="py-3 px-4 font-semibold">Chapters</th>
                        <th className="py-3 px-4 font-semibold">Rating</th>
                        <th className="py-3 px-4 font-semibold">Reviews</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DFD0]">
                      {stories.map((s) => (
                        <tr key={s.id} className="hover:bg-[#FAF7F2] transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-serif font-medium text-xs text-[#23201E] block">
                              {s.title}
                            </span>
                            <span className="text-[10px] text-[#73665F]">By {s.author}</span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-[#73665F]">
                            {s.primaryCategory}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-[#23201E]">
                            {s.chapters.length} Bab
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#8C3B45]">
                              <Star className="w-3 h-3 fill-[#8C3B45]" />
                              {s.rating.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#73665F]">
                            {s.reviews?.length || 0}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold rounded-full ${
                              (s.status || 'published') === 'published'
                                ? 'bg-[#E0F3EA] text-[#1E3A2F]'
                                : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}>
                              {s.status || 'published'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => setAdminPreviewStory(s)}
                              className="px-2.5 py-1 text-xs border border-[#D5C9B8] hover:border-[#8C3B45] text-[#23201E] hover:text-[#8C3B45] transition-colors cursor-pointer"
                            >
                              {isIndo ? 'Pratinjau' : 'Inspect'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* BROADCASTS & PLATFORM ANNOUNCEMENTS */}
          {/* ========================================================================= */}
          {activeSection === 'notifications' && (
            <div className="space-y-8">
              <div className="border-b border-[#E8DFD0] pb-6">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  PLATFORM ANNOUNCEMENTS & BROADCASTS
                </span>
                <h1 className="font-serif text-3xl text-[#23201E] font-light">
                  EDITORIAL BROADCASTS
                </h1>
                <p className="text-xs text-[#73665F] font-serif italic mt-1">
                  Broadcast notices, new chapter announcements, and reading reminders to all platform readers.
                </p>
              </div>

              {/* Broadcast Composer */}
              <div className="bg-white border border-[#E8DFD0] p-6 shadow-xs space-y-5">
                <h3 className="font-serif text-lg font-medium text-[#23201E] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#8C3B45]" />
                  <span>Send Real-Time Reader Broadcast</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                      Broadcast Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      placeholder="e.g. Bab Baru Tersedia atau Informasi Rilis"
                      className="w-full border border-[#D5C9B8] px-3 py-2 text-xs focus:outline-none focus:border-[#8C3B45]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                      Category Type
                    </label>
                    <select
                      value={notifType}
                      onChange={(e) => setNotifType(e.target.value as any)}
                      className="w-full border border-[#D5C9B8] px-3 py-2 text-xs bg-white focus:outline-none"
                    >
                      <option value="new_story">Karya Baru (New Story)</option>
                      <option value="new_chapter">Bab Baru (New Chapter)</option>
                      <option value="reading_reminder">Pengingat Baca (Reminder)</option>
                      <option value="story_update">Pembaruan Cerita (Update)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                    Related Novel (Optional)
                  </label>
                  <select
                    value={notifStoryId}
                    onChange={(e) => setNotifStoryId(e.target.value)}
                    className="w-full border border-[#D5C9B8] px-3 py-2 text-xs bg-white focus:outline-none"
                  >
                    <option value="">General Platform Announcement</option>
                    {stories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} ({s.author})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                    Message Content *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    placeholder="Write the message that will appear in reader notifications..."
                    className="w-full border border-[#D5C9B8] p-3 text-xs focus:outline-none focus:border-[#8C3B45] leading-relaxed"
                  />
                </div>

                {broadcastError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
                    <span>{broadcastError}</span>
                    <button type="button" onClick={() => setBroadcastError(null)} className="font-bold ml-3 cursor-pointer">✕</button>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!notifTitle.trim() || !notifMessage.trim()) {
                        setBroadcastError(isIndo ? 'Harap lengkapi judul dan pesan pengumuman.' : 'Please enter title and message.');
                        return;
                      }
                      setBroadcastError(null);
                      if (onPublishNotification) {
                        onPublishNotification({
                          title: notifTitle.trim(),
                          message: notifMessage.trim(),
                          type: notifType,
                          storyId: notifStoryId || undefined,
                        });
                      }
                      addActivity({
                        type: 'publish',
                        title: 'Pengumuman disiarkan oleh redaksi',
                        username: currentUser?.username || 'admin',
                        timestamp: 'Baru saja',
                        detail: notifTitle.trim(),
                      });
                      setNotifTitle('');
                      setNotifMessage('');
                      showBanner(isIndo ? 'Pemberitahuan berhasil disiarkan ke seluruh pembaca.' : 'Broadcast sent to all readers.');
                    }}
                    className="px-6 py-2.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Send Announcement</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SETTINGS SECTION */}
          {/* ========================================================================= */}
          {activeSection === 'settings' && (
            <div className="space-y-8 max-w-2xl">
              <div className="border-b border-[#E8DFD0] pb-6">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  PREFERENCES & SYSTEM
                </span>
                <h1 className="font-serif text-3xl text-[#23201E] font-light">
                  Settings
                </h1>
              </div>

              <div className="bg-white p-6 border border-[#E8DFD0] space-y-6">
                <div>
                  <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                    Platform Publication Title
                  </label>
                  <input
                    type="text"
                    value={platformTitle}
                    onChange={(e) => setPlatformTitle(e.target.value)}
                    className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8DFD0]">
                  <div>
                    <span className="text-xs font-medium text-[#23201E] block">
                      Allow Public Reader Registrations
                    </span>
                    <span className="text-[11px] text-[#73665F]">
                      When enabled, visitors can freely create reader accounts.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowPublicRegistrations}
                    onChange={(e) => setAllowPublicRegistrations(e.target.checked)}
                    className="w-4 h-4 accent-[#8C3B45]"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E8DFD0]">
                  <div>
                    <span className="text-xs font-medium text-[#23201E] block">
                      Auto-Publish Community Reviews
                    </span>
                    <span className="text-[11px] text-[#73665F]">
                      Reader reviews appear instantly without pre-moderation.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoPublishReviews}
                    onChange={(e) => setAutoPublishReviews(e.target.checked)}
                    className="w-4 h-4 accent-[#8C3B45]"
                  />
                </div>

                <div className="pt-4 border-t border-[#E8DFD0] flex justify-end">
                  <button
                    onClick={() => {
                      localStorage.setItem(
                        'lecrin_admin_settings',
                        JSON.stringify({
                          platformTitle,
                          allowPublicRegistrations,
                          autoPublishReviews,
                        })
                      );
                      showBanner(isIndo ? 'Pengaturan berhasil disimpan.' : 'Settings saved successfully.');
                    }}
                    className="px-6 py-2 bg-[#23201E] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 14. READER ACCOUNT DETAILS MODAL */}
      {/* Respects reader privacy: no private notes or highlighted passages exposed */}
      {/* ========================================================================= */}
      {selectedReader && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-lg shadow-2xl p-6 relative">
            <button
              onClick={() => setSelectedReader(null)}
              className="absolute top-4 right-4 text-[#8C7E78] hover:text-[#23201E] p-1 text-sm font-semibold"
            >
              ✕
            </button>

            <div className="flex items-center gap-4 pb-4 border-b border-[#E8DFD0] mb-4">
              <img
                src={selectedReader.avatar}
                alt={selectedReader.name}
                className="w-14 h-14 rounded-full object-cover border border-[#D5C9B8]"
              />
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-[#8C3B45] block">
                  {selectedReader.role === 'writer' ? 'WRITER DETAILS' : 'READER DETAILS'}
                </span>
                <h3 className="font-serif text-xl font-medium text-[#23201E]">
                  {selectedReader.name}
                </h3>
                <span className="text-xs text-[#73665F] font-mono">
                  @{selectedReader.username} · {selectedReader.email}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-[#73665F]">
              <div className="p-3 bg-white border border-[#E8DFD0] italic leading-relaxed">
                «{selectedReader.bio || (selectedReader.role === 'writer' ? 'Active writer on L’ÉCRIN.' : 'Active reader on L’ÉCRIN.')}»
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Registration Date:</span>
                  <span className="font-medium text-[#23201E] mt-0.5 block">{selectedReader.createdAt}</span>
                </div>
                <div className="p-3 bg-white border border-[#E8DFD0]">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Last Login:</span>
                  <span className="font-medium text-[#23201E] mt-0.5 block">{selectedReader.lastLogin}</span>
                </div>
              </div>

              {selectedReader.role === 'writer' ? (
                (() => {
                  const ownedStories = stories.filter(
                    (s) => s.authorId === (selectedReader.authorId || selectedReader.id)
                  );
                  const totalChaps = ownedStories.reduce((sum, s) => sum + s.chapters.length, 0);
                  const publishedCount = ownedStories.filter(
                    (s) => !s.status || s.status === 'published'
                  ).length;
                  return (
                    <>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Total Books:</span>
                          <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                            {ownedStories.length}
                          </span>
                        </div>
                        <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Published:</span>
                          <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                            {publishedCount}
                          </span>
                        </div>
                        <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Chapters:</span>
                          <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                            {totalChaps}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-white border border-[#E8DFD0]">
                        <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block mb-1">
                          {isIndo ? 'Karya Penulis:' : 'Written Stories:'}
                        </span>
                        {ownedStories.length === 0 ? (
                          <span className="text-xs text-[#8C7E78]">
                            {isIndo ? 'Belum ada naskah.' : 'No stories yet.'}
                          </span>
                        ) : (
                          <ul className="space-y-1 text-xs text-[#23201E]">
                            {ownedStories.map((st) => (
                              <li key={st.id} className="font-medium">
                                • {st.titleId || st.title}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </>
                  );
                })()
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Completed:</span>
                      <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                        {selectedReader.booksReadCount || 0}
                      </span>
                    </div>
                    <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Saved Stories:</span>
                      <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                        {selectedReader.savedStoriesCount ?? (currentUser?.id === selectedReader.id ? savedStoryIds?.size ?? 0 : 0)}
                      </span>
                    </div>
                    <div className="p-3 bg-white border border-[#E8DFD0] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Bookmarks:</span>
                      <span className="font-serif text-xl text-[#23201E] font-medium mt-0.5 block">
                        {selectedReader.bookmarksCount ?? 0}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-[#E8DFD0]">
                    <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Current Reading:</span>
                    <span className="font-medium text-[#8C3B45] mt-0.5 block">
                      {selectedReader.currentlyReading || 'Browsing catalog'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8DFD0] flex justify-end">
              <button
                onClick={() => setSelectedReader(null)}
                className="px-4 py-1.5 bg-[#23201E] text-white text-xs uppercase tracking-wider font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 15. SUSPEND CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {suspendTargetUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 w-full max-w-md shadow-2xl p-6 relative">
            <h3 className="font-serif text-xl font-medium text-[#8C3B45] mb-2">
              Confirm Account Suspension
            </h3>
            <p className="text-xs text-[#73665F] leading-relaxed mb-6">
              Are you sure you want to suspend the reader account for <strong>@{suspendTargetUser.username}</strong> ({suspendTargetUser.name})?
              Suspended users will not be able to log in to the reading platform until reactivated.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setSuspendTargetUser(null)}
                className="px-4 py-1.5 border border-[#D5C9B8] text-xs text-[#73665F]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  suspendUser(suspendTargetUser.id);
                  setSuspendTargetUser(null);
                  showBanner(`Account @${suspendTargetUser.username} has been suspended.`);
                }}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                Suspend Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STORY REVISION / REJECTION REVIEW MODAL                                   */}
      {/* ========================================================================= */}
      {storyReviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DFD0] w-full max-w-md shadow-2xl p-6 relative space-y-4">
            <h3 className="font-serif text-xl font-medium text-[#23201E]">
              {storyReviewTarget.decision === 'revision_requested'
                ? isIndo
                  ? 'Minta Revisi Naskah'
                  : 'Request Story Revision'
                : isIndo
                ? 'Tolak Pengajuan Naskah'
                : 'Reject Story Submission'}
            </h3>
            <p className="text-xs text-[#73665F]">
              {storyReviewTarget.story.titleId || storyReviewTarget.story.title} · {storyReviewTarget.story.author}
            </p>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-semibold">
                {storyReviewTarget.decision === 'revision_requested'
                  ? isIndo
                    ? 'Catatan Revisi untuk Penulis:'
                    : 'Revision Feedback:'
                  : isIndo
                  ? 'Alasan Penolakan:'
                  : 'Rejection Reason:'}
              </label>
              <textarea
                rows={3}
                value={storyReviewNote}
                onChange={(e) => setStoryReviewNote(e.target.value)}
                placeholder={isIndo ? 'Tulis catatan tinjauan untuk penulis...' : 'Write feedback note for the writer...'}
                className="w-full border border-[#D5C9B8] p-2.5 text-xs focus:outline-none focus:border-[#8C3B45]"
              />
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setStoryReviewTarget(null);
                  setStoryReviewNote('');
                }}
                className="px-4 py-1.5 border border-[#D5C9B8] text-xs text-[#73665F] cursor-pointer"
              >
                {isIndo ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleStoryReviewDecision(
                    storyReviewTarget.story,
                    storyReviewTarget.decision,
                    storyReviewNote.trim() || undefined
                  );
                  setStoryReviewTarget(null);
                  setStoryReviewNote('');
                }}
                className={`px-4 py-1.5 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                  storyReviewTarget.decision === 'rejected'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#8C3B45] hover:bg-[#722F37]'
                }`}
              >
                {storyReviewTarget.decision === 'rejected'
                  ? isIndo
                    ? 'Konfirmasi Tolak'
                    : 'Confirm Reject'
                  : isIndo
                  ? 'Kirim Permintaan Revisi'
                  : 'Send Revision Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* IN-DASHBOARD STORY PREVIEW MODAL (Admin strictly stays in admin dashboard) */}
      {/* ========================================================================= */}
      <StoryPreviewModal
        story={adminPreviewStory}
        onClose={() => setAdminPreviewStory(null)}
        language={language}
      />

      {/* DELETE STORY CONFIRMATION MODAL */}
      {deleteTargetStory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 w-full max-w-md shadow-2xl p-6 relative">
            <h3 className="font-serif text-xl font-medium text-[#8C3B45] mb-2">
              {isIndo ? 'Hapus Novel dari Katalog' : 'Delete Book Permanently'}
            </h3>
            <p className="text-xs text-[#73665F] leading-relaxed mb-6">
              {isIndo
                ? `Apakah Anda yakin ingin menghapus novel «${deleteTargetStory.titleId || deleteTargetStory.title}» secara permanen dari katalog?`
                : `Permanently delete "${deleteTargetStory.title}" from the catalog?`}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTargetStory(null)}
                className="px-4 py-1.5 border border-[#D5C9B8] text-xs text-[#73665F] cursor-pointer"
              >
                {isIndo ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDeleteBook}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {isIndo ? 'Hapus Novel' : 'Delete Book'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
