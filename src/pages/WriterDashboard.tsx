import React, { useState, useMemo } from 'react';
import { Story, BookStatus, ReadingProgress } from '../types';
import { useAuth } from '../context/AuthContext';
import { StoryFormPanel, GENRE_OPTIONS } from '../components/StoryFormPanel';
import { ChapterManagementPanel } from '../components/ChapterManagementPanel';
import { StoryPreviewModal } from '../components/StoryPreviewModal';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  LogOut,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  Send,
} from 'lucide-react';

interface WriterDashboardProps {
  stories: Story[];
  readingProgress?: Record<string, ReadingProgress>;
  onAddStory: (newStory: Story) => void;
  onUpdateStory: (updatedStory: Story) => void;
  onDeleteStory: (storyId: string) => void;
  onSignOut: () => void;
  language: 'en' | 'id';
  cloudConnected?: boolean;
  cloudUserEmail?: string;
  cloudSyncing?: boolean;
  cloudStatus?: { type: 'success' | 'error' | 'warning'; text: string } | null;
  onDismissCloudStatus?: () => void;
  onConnectCloudSync?: () => void;
  onManualCloudSync?: () => void;
}

export const WriterDashboard: React.FC<WriterDashboardProps> = ({
  stories,
  onAddStory,
  onUpdateStory,
  onDeleteStory,
  onSignOut,
  language,
  cloudConnected = false,
  cloudUserEmail,
  cloudSyncing = false,
  cloudStatus = null,
  onDismissCloudStatus,
  onConnectCloudSync,
  onManualCloudSync,
}) => {
  const isIndo = language === 'id';
  const { currentUser, activities, addActivity } = useAuth();

  // Sidebar navigation tabs
  const [activeSection, setActiveSection] = useState<'overview' | 'books' | 'chapters'>('overview');

  // Book Management States
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [bookStatusFilter, setBookStatusFilter] = useState<'all' | BookStatus>('all');
  const [bookGenreFilter, setBookGenreFilter] = useState<string>('all');
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [selectedChapterBookId, setSelectedChapterBookId] = useState<string | undefined>(undefined);

  // In-Dashboard Preview Modal state
  const [writerPreviewStory, setWriterPreviewStory] = useState<Story | null>(null);

  // Success message banner
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [deleteTargetStory, setDeleteTargetStory] = useState<Story | null>(null);

  const ownerAuthorId = currentUser?.authorId || currentUser?.id || '';

  // Strictly scoped to this writer's own stories
  const writerStories = useMemo(() => {
    if (!ownerAuthorId) return [];
    return stories.filter((s) => s.authorId === ownerAuthorId);
  }, [stories, ownerAuthorId]);

  // Writer's own activity feed
  const writerActivities = useMemo(() => {
    if (!currentUser) return [];
    return activities.filter((a) => a.username === currentUser.username);
  }, [activities, currentUser]);

  const showBanner = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  if (!currentUser || currentUser.role !== 'writer') {
    return null;
  }

  // Open Form to Add New Book
  const handleOpenAddBook = () => {
    setEditingStory(null);
    setIsAddingBook(true);
  };

  // Open Form to Edit Existing Book (ownership verified)
  const handleOpenEditBook = (story: Story) => {
    if (story.authorId !== ownerAuthorId) return;
    setEditingStory(story);
    setIsAddingBook(true);
  };

  // Save Book Form (Create or Update)
  const handleSaveBook = (savedStory: Story, isNew: boolean) => {
    if (isNew) {
      onAddStory({
        ...savedStory,
        author: currentUser.name,
        authorId: ownerAuthorId,
      });
      addActivity({
        type: 'publish',
        title:
          savedStory.status === 'pending_review'
            ? 'Cerita baru diajukan untuk tinjauan Admin'
            : 'Draf cerita baru dibuat oleh penulis',
        username: currentUser.username,
        timestamp: 'Baru saja',
        detail: `«${savedStory.titleId || savedStory.title}»`,
      });
      showBanner(
        savedStory.status === 'pending_review'
          ? isIndo
            ? `Cerita «${savedStory.titleId || savedStory.title}» berhasil diajukan untuk tinjauan Admin!`
            : `Story "${savedStory.title}" submitted for Admin review!`
          : isIndo
          ? `Draf cerita «${savedStory.titleId || savedStory.title}» berhasil disimpan!`
          : `Draft "${savedStory.title}" saved!`
      );
    } else {
      if (savedStory.authorId !== ownerAuthorId) return;
      onUpdateStory(savedStory);
      addActivity({
        type: 'chapter',
        title: 'Cerita diperbarui oleh penulis',
        username: currentUser.username,
        timestamp: 'Baru saja',
        detail: `Memperbarui «${savedStory.titleId || savedStory.title}»`,
      });
      showBanner(
        isIndo
          ? `Cerita «${savedStory.titleId || savedStory.title}» berhasil diperbarui.`
          : `Story "${savedStory.title}" updated.`
      );
    }

    setIsAddingBook(false);
  };

  // Submit Draft / Revision for Admin Review
  const handleSubmitForReview = (story: Story) => {
    if (story.authorId !== ownerAuthorId) return;
    const updated: Story = {
      ...story,
      status: 'pending_review',
      reviewNote: undefined,
      updatedAt: 'Just now',
    };
    onUpdateStory(updated);
    addActivity({
      type: 'publish',
      title: 'Cerita diajukan untuk tinjauan Admin',
      username: currentUser.username,
      timestamp: 'Baru saja',
      detail: `Mengajukan «${story.titleId || story.title}»`,
    });
    showBanner(
      isIndo
        ? `«${story.titleId || story.title}» diajukan ke Admin untuk ditinjau.`
        : `"${story.title}" submitted to Admin for review.`
    );
  };

  // Delete Own Book with Confirmation
  const handleDeleteBookWithConfirm = (story: Story) => {
    if (story.authorId !== ownerAuthorId) return;
    setDeleteTargetStory(story);
  };

  const confirmDeleteStory = () => {
    if (!deleteTargetStory || deleteTargetStory.authorId !== ownerAuthorId) return;
    const bookTitle = deleteTargetStory.titleId || deleteTargetStory.title;
    onDeleteStory(deleteTargetStory.id);
    showBanner(isIndo ? `Cerita «${bookTitle}» berhasil dihapus.` : `Story "${deleteTargetStory.title}" deleted.`);
    setDeleteTargetStory(null);
  };

  // Filtered writer stories
  const filteredStories = writerStories.filter((s) => {
    const q = bookSearchQuery.toLowerCase();
    const matchesQuery =
      s.title.toLowerCase().includes(q) ||
      (s.titleId && s.titleId.toLowerCase().includes(q));

    const matchesStatus =
      bookStatusFilter === 'all' || (s.status || 'published') === bookStatusFilter;

    const matchesGenre =
      bookGenreFilter === 'all' || s.primaryCategory === bookGenreFilter;

    return matchesQuery && matchesStatus && matchesGenre;
  });

  // Writer Overview Metrics
  const totalPublished = writerStories.filter((s) => (s.status || 'published') === 'published').length;
  const totalPendingReview = writerStories.filter((s) => s.status === 'pending_review').length;
  const totalDraftsOrRevisions = writerStories.filter(
    (s) => s.status === 'draft' || s.status === 'revision_requested'
  ).length;
  const totalChapters = writerStories.reduce((sum, s) => sum + (s.chapters?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] flex flex-col md:flex-row font-sans selection:bg-[#E8DFD0]">
      {/* WRITER SIDEBAR (Preserves exact Admin sidebar design) */}
      <aside className="w-full md:w-64 bg-[#1C1917] text-[#FAF7F2] border-r border-[#2E2825] flex flex-col justify-between shrink-0 shadow-lg">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-[#2E2825]">
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A880] block font-mono">
              WRITER STUDIO
            </span>
            <h2 className="font-serif text-2xl font-light tracking-[0.16em] uppercase text-white mt-1">
              L'ÉCRIN <span className="text-[#C5A880] font-sans text-sm font-semibold">WRITER</span>
            </h2>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#2E2825]/60 text-xs text-[#A6998E]">
              <span className="w-2 h-2 rounded-full bg-[#4EBA86]" />
              <span className="truncate">{currentUser.name}</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 text-xs uppercase tracking-[0.18em] font-medium text-[#A6998E]">
            <button
              onClick={() => {
                setActiveSection('overview');
                setIsAddingBook(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'overview' && !isAddingBook
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => {
                setActiveSection('books');
                setIsAddingBook(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'books' || isAddingBook
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4" />
                <span>{isIndo ? 'My Stories' : 'My Stories'}</span>
              </div>
              <span className="text-[10px] bg-[#2E2825] px-1.5 py-0.5 rounded-full text-[#C5A880]">
                {writerStories.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveSection('chapters');
                setIsAddingBook(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xs transition-colors cursor-pointer text-left ${
                activeSection === 'chapters' && !isAddingBook
                  ? 'bg-[#8C3B45] text-white font-semibold shadow-xs'
                  : 'hover:bg-[#2A2421] hover:text-[#FAF7F2]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Chapters</span>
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

      {/* MAIN WRITER CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header Bar */}
        <header className="bg-[#FAF7F2] border-b border-[#E8DFD0] px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#8C7E78] font-mono">
              WRITER STUDIO · {activeSection.toUpperCase()}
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
                className="relative z-10 px-3 py-2 border border-[#D5C9B8] bg-white hover:border-[#23201E] active:scale-[0.98] disabled:opacity-60 text-[#23201E] text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <span>{cloudSyncing ? (isIndo ? 'Menghubungkan...' : 'Connecting...') : (isIndo ? 'Hubungkan Sync Cloud' : 'Enable Cloud Sync')}</span>
              </button>
            )}

            <button
              onClick={handleOpenAddBook}
              className="px-4 py-2 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Story</span>
            </button>
          </div>
        </header>

        {/* Cloud Sync Connection Warning when not yet linked to Firebase */}
        {!cloudConnected && !cloudStatus && onConnectCloudSync && (
          <div className="px-8 py-3 border-b bg-[#5B4112] text-[#FDF2DC] border-[#825F1C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span>
              {isIndo
                ? 'Sync Cloud Firebase belum aktif — buku/bab baru hanya tersimpan di browser ini dan belum masuk ke koleksi stories di Firebase sebelum Anda menghubungkan Google Sync Cloud.'
                : 'Firebase Cloud Sync is not connected yet — new stories are saved only in this browser and will not appear in Firebase Firestore until you enable Cloud Sync.'}
            </span>
            <button
              type="button"
              onClick={onConnectCloudSync}
              disabled={cloudSyncing}
              className="px-3.5 py-1.5 bg-[#FAF7F2] hover:bg-white text-[#23201E] text-[11px] uppercase tracking-[0.14em] font-semibold shrink-0 cursor-pointer disabled:opacity-60"
            >
              {cloudSyncing
                ? isIndo
                  ? 'Menghubungkan...'
                  : 'Connecting...'
                : isIndo
                ? 'Hubungkan Sync Cloud'
                : 'Enable Cloud Sync'}
            </button>
          </div>
        )}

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
            <button onClick={() => setSuccessBanner(null)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">
              ✕
            </button>
          </div>
        )}

        <div className="p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* OVERVIEW */}
          {activeSection === 'overview' && !isAddingBook && (
            <div className="space-y-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                  WRITER WORKSPACE
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl text-[#23201E] font-light">
                  L'ÉCRIN WRITER
                </h1>
                <p className="text-sm text-[#73665F] font-serif italic mt-1">
                  {isIndo
                    ? 'Tulis karya baru, kelola bab, dan ajukan naskah untuk tinjauan redaksi Admin.'
                    : 'Write original stories, manage chapters, and submit manuscripts for Admin review.'}
                </p>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">My Stories</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {writerStories.length}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Total works</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Published</span>
                  <span className="font-serif text-3xl text-[#2C6E49] font-light block mt-1">
                    {totalPublished}
                  </span>
                  <span className="text-[10px] text-[#4EBA86] mt-1 block">Approved live</span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">In Review / Draft</span>
                  <span className="font-serif text-3xl text-[#8C3B45] font-light block mt-1">
                    {totalPendingReview + totalDraftsOrRevisions}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">
                    {totalPendingReview} pending · {totalDraftsOrRevisions} drafts/revisions
                  </span>
                </div>

                <div className="p-5 bg-white border border-[#E8DFD0] shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block">Total Chapters</span>
                  <span className="font-serif text-3xl text-[#23201E] font-light block mt-1">
                    {totalChapters}
                  </span>
                  <span className="text-[10px] text-[#73665F] mt-1 block">Chapters written</span>
                </div>
              </div>

              {/* Activity & Start Writing Shortcut */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Writer Activity Feed (2 cols) */}
                <div className="lg:col-span-2 bg-white border border-[#E8DFD0] p-6 shadow-xs">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD0] mb-4">
                    <h3 className="font-serif text-lg font-medium text-[#23201E]">
                      Recent Writing Activity
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
                      @{currentUser.username}
                    </span>
                  </div>

                  {writerActivities.length === 0 ? (
                    <p className="text-xs text-[#73665F] font-serif italic py-4">
                      {isIndo
                        ? 'Belum ada aktivitas penulisan tercatat. Mulai tulis cerita pertama Anda.'
                        : 'No writing activity yet. Start writing your first story.'}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {writerActivities.slice(0, 7).map((act) => (
                        <div
                          key={act.id}
                          className="flex items-start justify-between gap-4 pb-3 border-b border-black/5 last:border-0"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-[#8C3B45] mt-1.5 shrink-0" />
                            <div>
                              <p className="text-xs font-medium text-[#23201E]">{act.title}</p>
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
                  )}
                </div>

                {/* Quick Editorial Shortcuts (1 col) */}
                <div className="space-y-6">
                  <div className="bg-[#F2ECE1] border border-[#DFD5C4] p-6">
                    <h4 className="font-serif text-base font-semibold text-[#23201E] mb-2">
                      Publish a New Story
                    </h4>
                    <p className="text-xs text-[#73665F] font-light leading-relaxed mb-4">
                      Create original titles with multi-chapter novel arcs. Submitted works go to Admin for editorial approval.
                    </p>
                    <button
                      onClick={handleOpenAddBook}
                      className="w-full py-2.5 bg-[#23201E] hover:bg-[#38312D] text-white text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Start Writing</span>
                    </button>
                  </div>

                  <div className="bg-white border border-[#E8DFD0] p-6">
                    <h4 className="font-serif text-base font-semibold text-[#23201E] mb-2">
                      Manage Chapters
                    </h4>
                    <p className="text-xs text-[#73665F] font-light leading-relaxed mb-4">
                      Add new chapters, edit existing paragraphs, reorder chapter sequences, and upload book covers.
                    </p>
                    <button
                      onClick={() => setActiveSection('chapters')}
                      className="w-full py-2 border border-[#D5C9B8] hover:border-[#8C3B45] text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer text-[#23201E] hover:text-[#8C3B45]"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Open Chapter Manager</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BOOKS MANAGEMENT & ADD/EDIT STORY FORM */}
          {(activeSection === 'books' || isAddingBook) && (
            <div className="space-y-8">
              {!isAddingBook ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DFD0] pb-6">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
                        WRITER MANUSCRIPTS
                      </span>
                      <h1 className="font-serif text-3xl text-[#23201E] font-light">
                        MY STORIES ({writerStories.length})
                      </h1>
                    </div>

                    <button
                      onClick={handleOpenAddBook}
                      className="px-5 py-2.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Story</span>
                    </button>
                  </div>

                  {/* Search and Filters Bar */}
                  <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 border border-[#E8DFD0]">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#8C7E78] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={bookSearchQuery}
                        onChange={(e) => setBookSearchQuery(e.target.value)}
                        placeholder="Search your stories by title..."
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
                        <option value="published">Published</option>
                        <option value="pending_review">Pending Review</option>
                        <option value="revision_requested">Revision Requested</option>
                        <option value="rejected">Rejected</option>
                        <option value="draft">Draft</option>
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

                  {/* WRITER BOOK TABLE */}
                  <div className="bg-white border border-[#E8DFD0] overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#E8DFD0] bg-[#F7F3ED] text-[10px] uppercase tracking-wider text-[#73665F]">
                            <th className="py-3 px-4 font-semibold">Book</th>
                            <th className="py-3 px-4 font-semibold">Genre</th>
                            <th className="py-3 px-4 font-semibold">Status</th>
                            <th className="py-3 px-4 font-semibold">Updated</th>
                            <th className="py-3 px-4 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DFD0]">
                          {filteredStories.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-10 px-4 text-center text-xs text-[#73665F] font-serif italic">
                                {isIndo
                                  ? 'Belum ada cerita yang cocok. Klik "Add New Story" untuk mulai menulis.'
                                  : 'No stories found. Click "Add New Story" to start writing.'}
                              </td>
                            </tr>
                          ) : (
                            filteredStories.map((story) => {
                              const status = story.status || 'published';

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
                                          <span className="text-[11px] text-[#8C3B45] block mt-1">
                                            {isIndo ? 'Catatan Admin:' : 'Admin Note:'} {story.reviewNote}
                                          </span>
                                        )}
                                      </div>
                                    </div>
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

                                  {/* Updated */}
                                  <td className="py-3.5 px-4 text-[#73665F] font-mono">
                                    {story.updatedAt || 'Recent'}
                                  </td>

                                  {/* Actions */}
                                  <td className="py-3.5 px-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => setWriterPreviewStory(story)}
                                        className="p-1.5 hover:text-[#8C3B45] text-[#73665F] cursor-pointer"
                                        title={isIndo ? 'Pratinjau Cerita' : 'Preview Story'}
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          setSelectedChapterBookId(story.id);
                                          setActiveSection('chapters');
                                        }}
                                        className="p-1.5 hover:text-[#8C3B45] text-[#73665F] cursor-pointer"
                                        title={isIndo ? 'Kelola Bab' : 'Manage Chapters'}
                                      >
                                        <Layers className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleOpenEditBook(story)}
                                        className="p-1.5 hover:text-[#23201E] text-[#73665F] cursor-pointer"
                                        title={isIndo ? 'Edit Detail Cerita' : 'Edit Story Details'}
                                      >
                                        <Edit3 className="w-4 h-4" />
                                      </button>
                                      {(status === 'draft' || status === 'revision_requested') && (
                                        <button
                                          onClick={() => handleSubmitForReview(story)}
                                          className="px-2 py-1 border border-[#8C3B45]/40 text-[#8C3B45] hover:bg-[#8C3B45] hover:text-white text-[10px] uppercase font-mono tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                                          title={isIndo ? 'Ajukan ke Admin' : 'Submit for Admin Review'}
                                        >
                                          <Send className="w-3 h-3" />
                                          <span>{isIndo ? 'Ajukan' : 'Submit'}</span>
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleDeleteBookWithConfirm(story)}
                                        className="p-1.5 hover:text-red-600 text-[#8C7E78] cursor-pointer"
                                        title={isIndo ? 'Hapus Cerita' : 'Delete Story'}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                /* ADD NEW BOOK / EDIT STORY FORM (Exact existing StoryFormPanel) */
                <StoryFormPanel
                  editingStory={editingStory}
                  currentUser={currentUser}
                  language={language}
                  onSaveStory={handleSaveBook}
                  onCancel={() => setIsAddingBook(false)}
                  onBanner={showBanner}
                />
              )}
            </div>
          )}

          {/* CHAPTER MANAGEMENT SECTION (Exact existing ChapterManagementPanel) */}
          {activeSection === 'chapters' && !isAddingBook && (
            <ChapterManagementPanel
              mode="writer"
              stories={writerStories}
              selectedBookId={selectedChapterBookId}
              onSelectBookId={(id) => setSelectedChapterBookId(id)}
              onUpdateStory={(updatedStory) => {
                if (updatedStory.authorId !== ownerAuthorId) return;
                onUpdateStory(updatedStory);
              }}
              onPreviewStory={(s) => setWriterPreviewStory(s)}
              onBanner={showBanner}
              language={language}
              onCreateStoryClick={handleOpenAddBook}
            />
          )}
        </div>
      </div>

      {/* IN-DASHBOARD STORY PREVIEW MODAL */}
      <StoryPreviewModal
        story={writerPreviewStory}
        onClose={() => setWriterPreviewStory(null)}
        language={language}
        modeLabel={isIndo ? 'Pratinjau Cerita (Studio Penulis)' : 'Story Preview (Writer Studio)'}
      />

      {/* DELETE STORY CONFIRMATION MODAL */}
      {deleteTargetStory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 w-full max-w-md shadow-2xl p-6 relative">
            <h3 className="font-serif text-xl font-medium text-[#8C3B45] mb-2">
              {isIndo ? 'Hapus Cerita Permanen' : 'Delete Story'}
            </h3>
            <p className="text-xs text-[#73665F] leading-relaxed mb-6">
              {isIndo
                ? `Apakah Anda yakin ingin menghapus karya Anda «${deleteTargetStory.titleId || deleteTargetStory.title}» secara permanen?`
                : `Permanently delete your story "${deleteTargetStory.title}"?`}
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
                onClick={confirmDeleteStory}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {isIndo ? 'Hapus Cerita' : 'Delete Story'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
