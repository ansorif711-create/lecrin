import React, { useState } from 'react';
import { Story, ReadingProgress, Bookmark, Highlight, PrivateNote, ReadingGoal, ReadingStreak } from '../types';
import {
  BookOpen,
  Bookmark as BookmarkIcon,
  CheckCircle2,
  ArrowRight,
  Clock,
  Trash2,
  Highlighter,
  MessageSquare,
  Lock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { ReadingStreakGoalCard } from '../components/ReadingStreakGoalCard';

interface LibraryPageProps {
  stories: Story[];
  savedStoryIds: Set<string>;
  readingProgress: Record<string, ReadingProgress>;
  bookmarks: Bookmark[];
  highlights: Highlight[];
  privateNotes?: PrivateNote[];
  recentlyViewed?: Story[];
  readingStreak?: ReadingStreak;
  readingGoal?: ReadingGoal;
  onUpdateGoalTarget?: (target: number) => void;
  onRead: (story: Story, chapter?: number) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  onRemoveBookmark: (bookmarkId: string) => void;
  onRemoveHighlight: (id: string) => void;
  onDeleteNote?: (id: string) => void;
  onExplore: () => void;
  language?: 'en' | 'id';
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  stories,
  savedStoryIds,
  readingProgress,
  bookmarks,
  highlights,
  privateNotes = [],
  recentlyViewed = [],
  readingStreak = { currentStreak: 5, longestStreak: 12, lastReadDate: 'Today' },
  readingGoal = { id: 'g-1', userId: 'user-1', year: 2026, target: 20, completed: 8, createdAt: '2026-01-01' },
  onUpdateGoalTarget = () => {},
  onRead,
  onOpenBookDetail,
  onToggleSave,
  onRemoveBookmark,
  onRemoveHighlight,
  onDeleteNote,
  onExplore,
  language = 'en',
}) => {
  const [activeTab, setActiveTab] = useState<
    'reading' | 'saved' | 'finished' | 'bookmarks' | 'history' | 'notes'
  >('reading');

  const isIndo = language === 'id';

  // Currently reading stories (progress > 0 and < 100)
  const currentlyReadingStories = stories.filter(
    (s) => readingProgress[s.id] && readingProgress[s.id].percentage > 0 && readingProgress[s.id].percentage < 100
  );

  // Saved stories
  const savedStories = stories.filter((s) => savedStoryIds.has(s.id));

  // Finished stories (percentage >= 100 or marked completed)
  const finishedStories = stories.filter(
    (s) => readingProgress[s.id] && (readingProgress[s.id].percentage >= 100 || readingProgress[s.id].completed)
  );

  return (
    <div className="pb-24 paper-texture min-h-screen">
      {/* Library Editorial Marquee */}
      <section className="pt-14 pb-8 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] tracking-[0.28em] uppercase text-[#8C7E78] block mb-2 font-mono">
            {isIndo ? 'PERPUSTAKAAN PRIBADI' : 'PERSONAL COLLECTION'}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#23201E] tracking-tight mb-4">
            {isIndo ? 'Koleksi & Catatan Saya' : 'My Library'}
          </h1>
          <p className="text-xs sm:text-sm text-[#73665F] font-serif italic max-w-xl mb-6">
            {isIndo
              ? '«Ruang baca yang tenang untuk menyimpan bab favorit, jejak membaca, dan refleksi pribadi Anda.»'
              : '«A quiet sanctuary preserving your favorite passages, bookmarks, and reading milestones.»'}
          </p>

          {/* Reading Cadence & Annual Goal Card */}
          <ReadingStreakGoalCard
            streak={readingStreak}
            goal={readingGoal}
            onUpdateGoalTarget={onUpdateGoalTarget}
            language={language}
          />

          {/* Library Segmented Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#E8DFD0] pb-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab('reading')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'reading'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Sedang Dibaca' : 'Currently Reading'} ({currentlyReadingStories.length})
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'saved'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Disimpan' : 'Saved'} ({savedStories.length})
            </button>

            <button
              onClick={() => setActiveTab('finished')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'finished'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Selesai Dibaca' : 'Finished'} ({finishedStories.length})
            </button>

            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'bookmarks'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Penanda Buku' : 'Bookmarks'} ({bookmarks.length})
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'history'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Riwayat' : 'History'} ({recentlyViewed.length})
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'notes'
                  ? 'border-[#8C3B45] text-[#8C3B45] font-semibold'
                  : 'border-transparent text-[#73665F] hover:text-[#23201E]'
              }`}
            >
              {isIndo ? 'Catatan & Sorotan' : 'Notes & Highlights'} ({privateNotes.length + highlights.length})
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-12 px-6 max-w-7xl mx-auto">
        {/* ============================================================== */}
        {/* 1. CURRENTLY READING TAB                                       */}
        {/* ============================================================== */}
        {activeTab === 'reading' && (
          <div>
            {currentlyReadingStories.length === 0 ? (
              <div className="text-center py-20 bg-[#F6F1EA] border border-[#E8DFD0] p-10 max-w-xl mx-auto rounded-xs">
                <BookOpen className="w-8 h-8 text-[#8C7E78] mx-auto mb-3 opacity-50" />
                <h3 className="font-serif text-2xl font-light text-[#23201E] mb-2">
                  {isIndo ? 'Rak Anda sedang menanti.' : 'Your shelf is waiting.'}
                </h3>
                <p className="text-xs text-[#73665F] font-light max-w-md mx-auto mb-6">
                  {isIndo
                    ? 'Temukan novel orisinal yang layak disimpan dan mulailah membaca.'
                    : 'Discover a story worth keeping.'}
                </p>
                <button
                  onClick={onExplore}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                >
                  {isIndo ? 'JELAJAHI CERITA' : 'EXPLORE STORIES'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {currentlyReadingStories.map((story) => {
                  const progress = readingProgress[story.id];
                  const currentCh = story.chapters[progress.currentChapter - 1] || story.chapters[0];
                  const sTitle = isIndo && story.titleId ? story.titleId : story.title;
                  const chTitle = isIndo && currentCh.titleId ? currentCh.titleId : currentCh.title;

                  return (
                    <div
                      key={story.id}
                      className="p-5 bg-[#FAF7F2] border border-[#E8DFD0] hover:border-[#D5C9B8] transition-all flex flex-col justify-between rounded-xs"
                    >
                      <div className="flex gap-4">
                        <div className="w-18 aspect-[3/4] bg-[#241E1C] rounded-xs overflow-hidden shrink-0 shadow-xs">
                          <img
                            src={story.coverImage}
                            alt={sTitle}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <span className="text-[9px] uppercase tracking-wider text-[#8C7E78]">
                            {story.primaryCategory}
                          </span>
                          <h4 className="font-serif text-xl font-medium text-[#23201E] truncate mb-1">
                            {sTitle}
                          </h4>
                          <p className="text-xs text-[#73665F] font-sans truncate mb-3">
                            {isIndo ? 'Bab' : 'Chapter'} {progress.currentChapter} — <span className="italic font-serif">{chTitle}</span>
                          </p>

                          {/* Progress Line */}
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1.5 bg-[#E8DFD0] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#8C3B45] rounded-full"
                                style={{ width: `${progress.percentage}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono text-[#8C7E78] shrink-0">
                              {progress.percentage}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E8DFD0] text-xs">
                        <span className="text-[10px] text-[#A6998E]">
                          {isIndo ? 'Terakhir dibaca:' : 'Last read:'} {progress.lastReadDate}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenBookDetail?.(story)}
                            className="px-3 py-1.5 border border-[#D5C9B8] text-[10px] uppercase tracking-wider text-[#23201E] hover:border-[#8C7E78]"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => onRead(story, progress.currentChapter)}
                            className="px-4 py-1.5 bg-[#23201E] hover:bg-[#362B28] text-white text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{isIndo ? 'Lanjutkan' : 'Continue'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 2. SAVED EDITIONS TAB                                          */}
        {/* ============================================================== */}
        {activeTab === 'saved' && (
          <div>
            {savedStories.length === 0 ? (
              <div className="text-center py-20 bg-[#F6F1EA] border border-[#E8DFD0] p-10 max-w-xl mx-auto rounded-xs">
                <BookmarkIcon className="w-8 h-8 text-[#8C7E78] mx-auto mb-3 opacity-50" />
                <h3 className="font-serif text-2xl font-light text-[#23201E] mb-2">
                  {isIndo ? 'Belum ada buku yang disimpan.' : 'Your shelf is waiting.'}
                </h3>
                <p className="text-xs text-[#73665F] font-light max-w-md mx-auto mb-6">
                  {isIndo
                    ? 'Klik ikon simpan pada novel yang ingin Anda baca di waktu luang.'
                    : 'Discover a story worth keeping.'}
                </p>
                <button
                  onClick={onExplore}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                >
                  {isIndo ? 'JELAJAHI CERITA' : 'EXPLORE STORIES'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {savedStories.map((story) => {
                  const sTitle = isIndo && story.titleId ? story.titleId : story.title;
                  return (
                    <div
                      key={story.id}
                      className="group bg-[#FAF7F2] border border-[#E8DFD0] p-4 flex flex-col justify-between hover:border-[#D5C9B8] transition-all rounded-xs"
                    >
                      <div>
                        <div
                          onClick={() => onOpenBookDetail ? onOpenBookDetail(story) : onRead(story, 1)}
                          className="aspect-[3/4] bg-[#241E1C] rounded-xs overflow-hidden mb-3 shadow-xs cursor-pointer"
                        >
                          <img
                            src={story.coverImage}
                            alt={sTitle}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                          />
                        </div>

                        <span className="text-[9px] uppercase tracking-wider text-[#8C7E78] block">
                          {story.primaryCategory}
                        </span>
                        <h4
                          onClick={() => onOpenBookDetail ? onOpenBookDetail(story) : onRead(story, 1)}
                          className="font-serif text-base font-medium text-[#23201E] hover:text-[#8C3B45] cursor-pointer line-clamp-1"
                        >
                          {sTitle}
                        </h4>
                        <p className="text-xs text-[#73665F] font-sans truncate mb-4">
                          {story.author}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-[#E8DFD0]">
                        <button
                          type="button"
                          onClick={() => onRead(story, 1)}
                          className="flex-1 py-1.5 bg-[#23201E] hover:bg-[#362B28] text-white text-[10px] uppercase tracking-wider font-semibold cursor-pointer text-center"
                        >
                          {isIndo ? 'Baca' : 'Read'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSave(story)}
                          className="p-1.5 border border-[#D5C9B8] hover:text-red-600 transition-colors cursor-pointer"
                          title="Hapus dari simpanan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 3. FINISHED STORIES TAB                                        */}
        {/* ============================================================== */}
        {activeTab === 'finished' && (
          <div>
            {finishedStories.length === 0 ? (
              <div className="text-center py-20 bg-[#F6F1EA] border border-[#E8DFD0] p-10 max-w-xl mx-auto rounded-xs">
                <CheckCircle2 className="w-8 h-8 text-[#8C7E78] mx-auto mb-3 opacity-50" />
                <h3 className="font-serif text-2xl font-light text-[#23201E] mb-2">
                  {isIndo ? 'Belum Ada Cerita yang Ditamatkan' : 'No Finished Stories Yet'}
                </h3>
                <p className="text-xs text-[#73665F] font-light max-w-md mx-auto mb-6">
                  {isIndo
                    ? 'Selesaikan bab terakhir dari novel yang Anda baca untuk menandai kelulusan membaca Anda.'
                    : 'Complete the final chapter of any novel to see it preserved here.'}
                </p>
                <button
                  onClick={onExplore}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                >
                  {isIndo ? 'MULAI MEMBACA' : 'START READING'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {finishedStories.map((story) => {
                  const sTitle = isIndo && story.titleId ? story.titleId : story.title;
                  return (
                    <div
                      key={story.id}
                      className="p-5 bg-[#FAF7F2] border border-[#E8DFD0] flex items-center justify-between gap-5 rounded-xs"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 aspect-[3/4] bg-[#241E1C] rounded-xs overflow-hidden shrink-0 shadow-xs">
                          <img
                            src={story.coverImage}
                            alt={sTitle}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-[#3D5A45] font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isIndo ? 'Selesai Dibaca' : 'Completed'}</span>
                          </span>
                          <h4 className="font-serif text-lg font-medium text-[#23201E] leading-snug">
                            {sTitle}
                          </h4>
                          <p className="text-xs text-[#73665F] font-sans">
                            {story.author} · {story.chapters.length} {isIndo ? 'bab' : 'chapters'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenBookDetail ? onOpenBookDetail(story) : onRead(story, 1)}
                          className="px-3.5 py-1.5 border border-[#D5C9B8] hover:border-[#8C7E78] text-[10px] uppercase tracking-wider text-[#23201E] cursor-pointer"
                        >
                          {isIndo ? 'Beri Ulasan' : 'Review'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRead(story, 1)}
                          className="px-3.5 py-1.5 bg-[#23201E] hover:bg-[#362B28] text-white text-[10px] uppercase tracking-wider font-semibold cursor-pointer"
                        >
                          {isIndo ? 'Baca Ulang' : 'Re-read'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 4. BOOKMARKS TAB                                               */}
        {/* ============================================================== */}
        {activeTab === 'bookmarks' && (
          <div>
            {bookmarks.length === 0 ? (
              <div className="text-center py-20 bg-[#F6F1EA] border border-[#E8DFD0] p-10 max-w-xl mx-auto rounded-xs">
                <BookmarkIcon className="w-8 h-8 text-[#8C7E78] mx-auto mb-3 opacity-50" />
                <h3 className="font-serif text-2xl font-light text-[#23201E] mb-2">
                  {isIndo ? 'Belum Ada Penanda Buku.' : 'Nothing bookmarked yet.'}
                </h3>
                <p className="text-xs text-[#73665F] font-light max-w-md mx-auto mb-6">
                  {isIndo
                    ? 'Simpan momen penting dalam bab yang ingin Anda kunjungi kembali kelak.'
                    : 'Save a moment you want to return to.'}
                </p>
                <button
                  onClick={onExplore}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                >
                  {isIndo ? 'JELAJAHI BUKU' : 'DISCOVER STORIES'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookmarks.map((bm) => {
                  const story = stories.find((s) => s.id === bm.storyId);
                  const sTitle = isIndo && story?.titleId ? story.titleId : story?.title || bm.storyId;

                  return (
                    <div
                      key={bm.id}
                      className="p-5 bg-[#FAF7F2] border border-[#E8DFD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xs hover:border-[#D5C9B8] transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <BookmarkIcon className="w-3.5 h-3.5 text-[#8C3B45]" />
                          <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] font-mono">
                            {sTitle} · {isIndo ? 'Bab' : 'Chapter'} {bm.chapterNumber}
                          </span>
                          <span className="text-[10px] text-[#A6998E] ml-auto sm:ml-2">
                            {bm.timestamp}
                          </span>
                        </div>

                        <h4 className="font-serif text-lg font-medium text-[#23201E] mb-1">
                          {bm.chapterTitle}
                        </h4>

                        {bm.passageSnippet && (
                          <p className="font-serif italic text-xs text-[#584D47] line-clamp-2">
                            «{bm.passageSnippet}»
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {story && (
                          <button
                            type="button"
                            onClick={() => onRead(story, bm.chapterNumber)}
                            className="px-4 py-2 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{isIndo ? 'Buka Bab' : 'Open Chapter'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveBookmark(bm.id)}
                          className="p-2 border border-[#D5C9B8] hover:text-red-600 transition-colors cursor-pointer"
                          title="Hapus penanda"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 5. HISTORY TAB (Recently Viewed Stories)                       */}
        {/* ============================================================== */}
        {activeTab === 'history' && (
          <div>
            {recentlyViewed.length === 0 ? (
              <div className="text-center py-20 bg-[#F6F1EA] border border-[#E8DFD0] p-10 max-w-xl mx-auto rounded-xs">
                <Clock className="w-8 h-8 text-[#8C7E78] mx-auto mb-3 opacity-50" />
                <h3 className="font-serif text-2xl font-light text-[#23201E] mb-2">
                  {isIndo ? 'Perjalanan membaca Anda dimulai di sini.' : 'Your reading journey begins here.'}
                </h3>
                <p className="text-xs text-[#73665F] font-light max-w-md mx-auto mb-6">
                  {isIndo
                    ? 'Buku-buku yang Anda buka akan dicatat di riwayat untuk memudahkan Anda kembali.'
                    : 'Stories you open will be preserved here for easy access.'}
                </p>
                <button
                  onClick={onExplore}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                >
                  {isIndo ? 'TEMUKAN CERITA' : 'DISCOVER STORIES'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
                {recentlyViewed.map((story) => {
                  const sTitle = isIndo && story.titleId ? story.titleId : story.title;
                  return (
                    <div
                      key={story.id}
                      onClick={() => onOpenBookDetail ? onOpenBookDetail(story) : onRead(story, 1)}
                      className="group cursor-pointer flex flex-col p-2 bg-[#FAF7F2] border border-[#E8DFD0] hover:border-[#8C7E78] transition-colors rounded-xs"
                    >
                      <div className="aspect-[3/4] bg-[#241E1C] rounded-xs overflow-hidden mb-2">
                        <img
                          src={story.coverImage}
                          alt={sTitle}
                          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                        />
                      </div>
                      <h5 className="font-serif text-sm font-medium text-[#23201E] group-hover:text-[#8C3B45] transition-colors line-clamp-1">
                        {sTitle}
                      </h5>
                      <p className="text-[10px] text-[#73665F] font-sans truncate">
                        {story.author}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* 6. PRIVATE NOTES & HIGHLIGHTS TAB (Reader Privacy Protected)  */}
        {/* ============================================================== */}
        {activeTab === 'notes' && (
          <div className="space-y-8">
            {/* Private Notes Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Lock className="w-4 h-4 text-[#8C3B45]" />
                <h3 className="font-serif text-2xl font-light text-[#23201E]">
                  {isIndo ? 'Catatan Pribadi Anda (Rahasia)' : 'My Private Notes'}
                </h3>
                <span className="text-[10px] uppercase tracking-wider text-[#3D5A45] font-semibold bg-[#3D5A45]/10 px-2 py-0.5 rounded-xs ml-auto">
                  {isIndo ? 'Hanya Anda yang Dapat Melihat' : 'Private to You'}
                </span>
              </div>

              {privateNotes.length === 0 ? (
                <div className="p-8 text-center bg-[#F6F1EA] border border-[#E8DFD0] rounded-xs text-xs text-[#8C7E78] font-light">
                  {isIndo
                    ? 'Belum ada catatan pribadi yang ditulis saat membaca bab.'
                    : 'No private notes written yet. Select text in any chapter to attach a note.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {privateNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-5 bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-[#8C7E78] font-mono mb-1">
                          <span>{note.storyTitle} · {isIndo ? 'Bab' : 'Chapter'} {note.chapterNumber}</span>
                          <span>{note.createdAt}</span>
                        </div>

                        {note.passageSnippet && (
                          <p className="font-serif italic text-xs text-[#73665F] border-l-2 border-[#D5C9B8] pl-2.5 py-0.5 mb-2">
                            «{note.passageSnippet}»
                          </p>
                        )}

                        <p className="font-serif text-sm text-[#23201E] leading-relaxed">
                          {note.content}
                        </p>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-[#E8DFD0]/70">
                        <button
                          type="button"
                          onClick={() => onDeleteNote?.(note.id)}
                          className="text-[11px] text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isIndo ? 'Hapus Catatan' : 'Delete'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Highlights Section */}
            <div className="pt-6 border-t border-[#E8DFD0]">
              <div className="flex items-center gap-2 mb-4">
                <Highlighter className="w-4 h-4 text-[#B38E5A]" />
                <h3 className="font-serif text-2xl font-light text-[#23201E]">
                  {isIndo ? 'Kutipan & Sorotan Kalimat' : 'My Highlights'}
                </h3>
              </div>

              {highlights.length === 0 ? (
                <div className="p-8 text-center bg-[#F6F1EA] border border-[#E8DFD0] rounded-xs text-xs text-[#8C7E78] font-light">
                  {isIndo
                    ? 'Belum ada kutipan yang disorot saat membaca.'
                    : 'No highlights saved yet.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {highlights.map((hl) => (
                    <div
                      key={hl.id}
                      className="p-5 bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-[#8C7E78] font-mono mb-2">
                          <span>{hl.storyTitle} · {isIndo ? 'Bab' : 'Chapter'} {hl.chapterNumber}</span>
                          <span>{hl.createdAt}</span>
                        </div>

                        <p
                          className={`font-serif italic text-sm leading-relaxed p-3 rounded-xs ${
                            hl.color === 'rose'
                              ? 'bg-[#8C3B45]/10 text-[#541E25] border-l-3 border-[#8C3B45]'
                              : hl.color === 'amber'
                              ? 'bg-[#B38E5A]/15 text-[#4D3817] border-l-3 border-[#B38E5A]'
                              : 'bg-[#4A3D36]/10 text-[#2B231F] border-l-3 border-[#4A3D36]'
                          }`}
                        >
                          «{hl.text}»
                        </p>

                        {hl.note && (
                          <p className="text-xs text-[#73665F] font-sans mt-2 pl-3">
                            <span className="font-semibold text-[#23201E]">{isIndo ? 'Catatan: ' : 'Note: '}</span>
                            {hl.note}
                          </p>
                        )}
                      </div>

                      <div className="flex justify-end pt-2 border-t border-[#E8DFD0]/70">
                        <button
                          type="button"
                          onClick={() => onRemoveHighlight(hl.id)}
                          className="text-[11px] text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isIndo ? 'Hapus' : 'Delete'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
