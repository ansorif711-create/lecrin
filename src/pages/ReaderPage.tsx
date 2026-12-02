import React, { useState, useEffect, useRef } from 'react';
import { Story, Chapter, Bookmark, Highlight, PrivateNote } from '../types';
import {
  ArrowLeft,
  Bookmark as BookmarkIcon,
  Settings,
  Type,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  MessageSquare,
  BookOpen,
  List,
  Check,
  X,
  Languages,
  Lock,
  Star,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { ThankYouCharacter3D } from '../components/ThankYouCharacter3D';

interface ReaderPageProps {
  story: Story;
  initialChapter?: number;
  onClose: () => void;
  onUpdateProgress: (storyId: string, chapter: number, percentage: number) => void;
  bookmarks: Bookmark[];
  onAddBookmark: (bookmark: Omit<Bookmark, 'id' | 'timestamp'>) => void;
  onRemoveBookmark: (bookmarkId: string) => void;
  highlights: Highlight[];
  onAddHighlight: (highlight: Omit<Highlight, 'id' | 'createdAt'>) => void;
  onRemoveHighlight: (id: string) => void;
  privateNotes?: PrivateNote[];
  onAddPrivateNote?: (note: Omit<PrivateNote, 'id' | 'createdAt'>) => void;
  onMarkFinished?: (storyId: string) => void;
  onOpenReviewModal?: (story: Story) => void;
  allStories?: Story[];
  onOpenOtherStory?: (story: Story) => void;
  currentUserId?: string;
}

export const ReaderPage: React.FC<ReaderPageProps> = ({
  story,
  initialChapter = 1,
  onClose,
  onUpdateProgress,
  bookmarks,
  onAddBookmark,
  onRemoveBookmark,
  highlights,
  onAddHighlight,
  onRemoveHighlight,
  privateNotes = [],
  onAddPrivateNote,
  onMarkFinished,
  onOpenReviewModal,
  allStories = [],
  onOpenOtherStory,
  currentUserId,
}) => {
  const [currentChapterIndex, setCurrentChapterIndex] = useState(
    Math.max(0, Math.min(Math.max(0, story.chapters.length - 1), initialChapter - 1))
  );
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');
  const [lineWidth, setLineWidth] = useState<'narrow' | 'standard' | 'wide'>('standard');
  const [readingTheme, setReadingTheme] = useState<'paper' | 'linen' | 'charcoal'>('paper');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Mobile immersive view: tap to toggle controls
  const [showControls, setShowControls] = useState(true);

  // Language state
  const [language, setLanguage] = useState<'en' | 'id'>(() => {
    try {
      const saved = localStorage.getItem('lecrin_reader_lang');
      if (saved === 'en' || saved === 'id') return saved;
    } catch (e) {}
    return 'id';
  });

  const isIndo = language === 'id';

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_reader_lang', language);
    } catch (e) {}
  }, [language]);

  // Drawers and toolbars
  const [showSettings, setShowSettings] = useState(false);
  const [showChaptersDrawer, setShowChaptersDrawer] = useState(false);
  const [showHighlightsDrawer, setShowHighlightsDrawer] = useState(false);
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);

  // Text selection highlight state
  const [selectedText, setSelectedText] = useState('');
  const [selectionRange, setSelectionRange] = useState<{ x: number; y: number } | null>(null);
  const [customNote, setCustomNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  // Bookmark ribbon fold state
  const [isRibbonAnimating, setIsRibbonAnimating] = useState(false);

  // End of book completion reached state
  const [hasFinishedStory, setHasFinishedStory] = useState(false);
  const [isFinishedMarked, setIsFinishedMarked] = useState(false);
  const endSectionRef = useRef<HTMLDivElement>(null);
  const hasAutoFinishedRef = useRef(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Sync chapter index and completion state when opening a different story or chapter
  useEffect(() => {
    const safeIdx = Math.max(0, Math.min(Math.max(0, story.chapters.length - 1), initialChapter - 1));
    setCurrentChapterIndex(safeIdx);
    setHasFinishedStory(false);
    setIsFinishedMarked(false);
    setScrollProgress(0);
    hasAutoFinishedRef.current = false;
  }, [story.id, initialChapter, story.chapters.length]);

  const currentChapter = story.chapters[currentChapterIndex] || story.chapters[0];
  const isFinalChapter = currentChapterIndex === Math.max(0, story.chapters.length - 1);

  // Active localized texts
  const displayTitle = isIndo && story.titleId ? story.titleId : story.title;
  const displayChapterTitle = currentChapter
    ? isIndo && currentChapter.titleId
      ? currentChapter.titleId
      : currentChapter.title
    : '';
  const displayParagraphs = currentChapter
    ? isIndo && currentChapter.paragraphsId && currentChapter.paragraphsId.length > 0
      ? currentChapter.paragraphsId
      : currentChapter.paragraphs || []
    : [];

  // Check if current chapter is bookmarked
  const currentChapterBookmark = currentChapter
    ? bookmarks.find((b) => b.storyId === story.id && b.chapterNumber === currentChapter.number)
    : undefined;

  // Handle Scroll Progress & Completion
  useEffect(() => {
    if (!currentChapter) return;
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const chapterPercent =
        docHeight > 0
          ? Math.min(100, Math.max(0, Math.round((scrollY / docHeight) * 100)))
          : 100;

      const totalChapters = Math.max(1, story.chapters.length);
      const overallPercent = Math.min(
        isFinalChapter ? 100 : 99,
        Math.max(1, Math.round(((currentChapterIndex + chapterPercent / 100) / totalChapters) * 100))
      );

      setScrollProgress(chapterPercent);
      onUpdateProgress(story.id, currentChapter.number, overallPercent);

      if (isFinalChapter && chapterPercent >= 95 && !hasAutoFinishedRef.current) {
        hasAutoFinishedRef.current = true;
        setHasFinishedStory(true);
        setIsFinishedMarked(true);
        onMarkFinished?.(story.id);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [story.id, story.chapters.length, currentChapter, currentChapterIndex, isFinalChapter, onUpdateProgress, onMarkFinished]);

  // Reset scroll when switching chapters
  const handleSelectChapter = (index: number) => {
    setCurrentChapterIndex(index);
    setShowChaptersDrawer(false);
    setHasFinishedStory(false);
    setScrollProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle Bookmark
  const handleToggleBookmark = () => {
    setIsRibbonAnimating(true);
    setTimeout(() => setIsRibbonAnimating(false), 600);

    if (currentChapterBookmark) {
      onRemoveBookmark(currentChapterBookmark.id);
    } else {
      onAddBookmark({
        storyId: story.id,
        chapterNumber: currentChapter.number,
        chapterTitle: displayChapterTitle,
        passageSnippet: displayParagraphs[0]?.slice(0, 100) + '...',
      });
    }
  };

  // Handle Mouse Selection for Text Highlighting & Private Note
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 3) {
      const text = selection.toString().trim();
      setSelectedText(text);

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelectionRange({
        x: rect.left + rect.width / 2,
        y: rect.top - 12 + window.scrollY,
      });
    } else {
      if (!showNoteInput) {
        setSelectionRange(null);
      }
    }
  };

  const handleSaveHighlight = (color: 'rose' | 'amber' | 'sepia') => {
    if (!selectedText) return;
    onAddHighlight({
      storyId: story.id,
      storyTitle: displayTitle,
      chapterNumber: currentChapter.number,
      text: selectedText,
      note: customNote || undefined,
      color,
    });

    if (customNote.trim() && onAddPrivateNote) {
      onAddPrivateNote({
        userId: currentUserId || 'current-user',
        storyId: story.id,
        storyTitle: displayTitle,
        chapterNumber: currentChapter.number,
        chapterTitle: displayChapterTitle,
        content: customNote.trim(),
        passageSnippet: selectedText.slice(0, 120),
      });
    }

    setSelectedText('');
    setSelectionRange(null);
    setCustomNote('');
    setShowNoteInput(false);
    window.getSelection()?.removeAllRanges();
  };

  // Touch Swipe for Mobile Chapter Transition
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Horizontal swipe threshold
    if (Math.abs(dx) > 90 && Math.abs(dy) < 50) {
      if (dx < 0 && currentChapterIndex < story.chapters.length - 1) {
        // Swipe left -> Next chapter
        handleSelectChapter(currentChapterIndex + 1);
      } else if (dx > 0 && currentChapterIndex > 0) {
        // Swipe right -> Previous chapter
        handleSelectChapter(currentChapterIndex - 1);
      }
    }
  };

  // Style configurations
  const themeClasses = {
    paper: 'bg-[#FAF7F2] text-[#23201E]',
    linen: 'bg-[#F2ECE1] text-[#2A2320]',
    charcoal: 'bg-[#181514] text-[#E8DFD0]',
  };

  const headerBorder = {
    paper: 'border-[#E8DFD0] bg-[#FAF7F2]/95',
    linen: 'border-[#DFD5C4] bg-[#F2ECE1]/95',
    charcoal: 'border-[#2E2825] bg-[#181514]/95',
  };

  const fontSizeClasses = {
    sm: 'text-base leading-relaxed',
    md: 'text-lg leading-loose',
    lg: 'text-xl leading-loose',
    xl: 'text-2xl leading-loose',
  };

  const widthClasses = {
    narrow: 'max-w-xl',
    standard: 'max-w-2xl',
    wide: 'max-w-3xl',
  };

  const highlightsForStory = highlights.filter((h) => h.storyId === story.id);
  const notesForStory = privateNotes.filter((n) => n.storyId === story.id);

  // Recommendations for the completion screen
  const completionRecommendations = allStories
    .filter((s) => s.id !== story.id)
    .slice(0, 3);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${themeClasses[readingTheme]} select-text overflow-x-hidden`}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Subtle Reading Progress line at the very top */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 bg-black/5">
        <div
          className={`h-full transition-all duration-150 ${
            readingTheme === 'charcoal' ? 'bg-[#D8B4AF]' : 'bg-[#8C3B45]'
          }`}
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* 2. Top Minimal Reading Navigation Bar (Show/hide toggleable) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 border-b backdrop-blur-md transition-all duration-300 ${
          headerBorder[readingTheme]
        } ${showControls ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}
      >
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 -ml-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
              title={isIndo ? 'Kembali' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="truncate max-w-[200px] sm:max-w-md">
              <span className="font-serif text-sm font-medium truncate block">
                {displayTitle}
              </span>
              <span className="text-[10px] uppercase tracking-wider opacity-60 font-sans block truncate">
                {isIndo ? 'Bab' : 'Ch.'} {currentChapter.number}: {displayChapterTitle}
              </span>
            </div>
          </div>

          {/* Reader Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Chapters Drawer Trigger */}
            <button
              onClick={() => setShowChaptersDrawer(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs uppercase tracking-wider opacity-75 hover:opacity-100 transition-opacity cursor-pointer border border-current/20 rounded-xs"
              title={isIndo ? 'Daftar Bab' : 'Chapters list'}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">
                {currentChapter.number}/{story.chapters.length}
              </span>
            </button>

            {/* Bookmark Button */}
            <button
              onClick={handleToggleBookmark}
              className={`p-1.5 transition-colors cursor-pointer ${
                currentChapterBookmark
                  ? 'text-[#8C3B45] opacity-100'
                  : 'opacity-70 hover:opacity-100'
              }`}
              title={currentChapterBookmark ? 'Hapus penanda' : 'Tandai bab'}
            >
              <BookmarkIcon
                className={`w-4 h-4 ${currentChapterBookmark ? 'fill-[#8C3B45]' : ''}`}
              />
            </button>

            {/* Highlights Drawer Trigger */}
            <button
              onClick={() => setShowHighlightsDrawer(true)}
              className="p-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer relative"
              title={isIndo ? 'Kutipan & Catatan' : 'Highlights'}
            >
              <Highlighter className="w-4 h-4" />
              {highlightsForStory.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#8C3B45]" />
              )}
            </button>

            {/* Settings Trigger */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
              title={isIndo ? 'Pengaturan Baca' : 'Reader Settings'}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Reader Settings Drawer/Popover */}
      {showSettings && (
        <div
          className={`fixed top-14 right-6 z-50 p-5 shadow-2xl border w-72 rounded-xs animate-in fade-in slide-in-from-top-2 duration-150 ${
            readingTheme === 'charcoal'
              ? 'bg-[#241F1C] border-[#3E3530]'
              : 'bg-[#FAF7F2] border-[#E8DFD0]'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-black/10 mb-4">
            <span className="text-[10px] uppercase tracking-[0.2em] opacity-60 font-sans">
              {isIndo ? 'PENGATURAN BACA' : 'TYPOGRAPHY'}
            </span>
            <button onClick={() => setShowSettings(false)} className="opacity-60 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Selector */}
          <div className="mb-4">
            <span className="text-xs uppercase tracking-wider opacity-70 block mb-2 font-sans">
              {isIndo ? 'Tema Kertas' : 'Paper Tone'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setReadingTheme('paper')}
                className={`py-2 text-xs rounded-xs border font-serif cursor-pointer ${
                  readingTheme === 'paper' ? 'border-[#8C3B45] font-semibold' : 'border-black/10'
                } bg-[#FAF7F2] text-[#23201E]`}
              >
                Paper
              </button>
              <button
                onClick={() => setReadingTheme('linen')}
                className={`py-2 text-xs rounded-xs border font-serif cursor-pointer ${
                  readingTheme === 'linen' ? 'border-[#8C3B45] font-semibold' : 'border-black/10'
                } bg-[#F2ECE1] text-[#2A2320]`}
              >
                Linen
              </button>
              <button
                onClick={() => setReadingTheme('charcoal')}
                className={`py-2 text-xs rounded-xs border font-serif cursor-pointer ${
                  readingTheme === 'charcoal' ? 'border-[#8C3B45] font-semibold' : 'border-white/10'
                } bg-[#181514] text-[#E8DFD0]`}
              >
                Night
              </button>
            </div>
          </div>

          {/* Font Size Selector */}
          <div className="mb-4">
            <span className="text-xs uppercase tracking-wider opacity-70 block mb-2 font-sans">
              {isIndo ? 'Ukuran Huruf' : 'Font Size'}
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`py-1.5 text-xs uppercase border rounded-xs cursor-pointer ${
                    fontSize === size ? 'border-[#8C3B45] bg-[#8C3B45]/10 font-bold' : 'border-current/20'
                  }`}
                >
                  {size.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Line Width */}
          <div>
            <span className="text-xs uppercase tracking-wider opacity-70 block mb-2 font-sans">
              {isIndo ? 'Lebar Paragraf' : 'Margin Width'}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['narrow', 'standard', 'wide'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setLineWidth(w)}
                  className={`py-1.5 text-xs capitalize border rounded-xs cursor-pointer ${
                    lineWidth === w ? 'border-[#8C3B45] bg-[#8C3B45]/10 font-bold' : 'border-current/20'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Chapters Table Drawer */}
      {showChaptersDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div
            className={`w-full max-w-md h-full p-6 sm:p-8 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200 ${
              readingTheme === 'charcoal' ? 'bg-[#1C1816] text-[#E8DFD0]' : 'bg-[#FAF7F2] text-[#23201E]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-current/15 mb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] opacity-60 block font-mono">
                    {displayTitle}
                  </span>
                  <h3 className="font-serif text-2xl font-light">
                    {isIndo ? 'Daftar Bab' : 'Chapters'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowChaptersDrawer(false)}
                  className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="divide-y divide-current/10 max-h-[70vh] overflow-y-auto">
                {story.chapters.map((ch, idx) => {
                  const isCurrent = idx === currentChapterIndex;
                  const chTitle = isIndo && ch.titleId ? ch.titleId : ch.title;
                  return (
                    <div
                      key={ch.number || idx}
                      onClick={() => handleSelectChapter(idx)}
                      className={`py-3.5 px-3 flex items-center justify-between transition-colors cursor-pointer rounded-xs ${
                        isCurrent ? 'bg-[#8C3B45]/10 font-semibold text-[#8C3B45]' : 'hover:bg-black/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs opacity-60 w-6">
                          {String(ch.number).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="font-serif text-sm truncate max-w-[240px]">
                            {chTitle}
                          </h4>
                          <span className="text-[10px] opacity-60 font-sans">
                            {ch.readTime || '8 min'}
                          </span>
                        </div>
                      </div>

                      {isCurrent && (
                        <span className="text-[10px] uppercase tracking-wider text-[#8C3B45]">
                          {isIndo ? 'Sedang Dibaca' : 'Current'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-current/15 text-center text-xs opacity-60">
              {story.chapters.length} {isIndo ? 'Bab Tersedia' : 'Chapters Total'}
            </div>
          </div>
        </div>
      )}

      {/* Highlights & Notes Drawer */}
      {showHighlightsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div
            className={`w-full max-w-md h-full p-6 sm:p-8 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200 ${
              readingTheme === 'charcoal' ? 'bg-[#1C1816] text-[#E8DFD0]' : 'bg-[#FAF7F2] text-[#23201E]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-current/15 mb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] opacity-60 block font-mono">
                    {displayTitle}
                  </span>
                  <h3 className="font-serif text-2xl font-light">
                    {isIndo ? 'Kutipan & Catatan Tepi' : 'Highlights & Notes'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowHighlightsDrawer(false)}
                  className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto space-y-4">
                {highlightsForStory.length === 0 ? (
                  <div className="text-center py-16 opacity-60 text-xs font-light">
                    {isIndo
                      ? 'Tandai kalimat mana pun di dalam teks untuk menyimpan kutipan atau menulis catatan pribadi.'
                      : 'Highlight any sentence in the story to save your favorite passages.'}
                  </div>
                ) : (
                  highlightsForStory.map((hl) => (
                    <div
                      key={hl.id}
                      className="p-4 border border-current/10 rounded-xs bg-current/5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px] opacity-60 font-mono">
                        <span>{isIndo ? 'Bab' : 'Chapter'} {hl.chapterNumber}</span>
                        <button
                          onClick={() => onRemoveHighlight(hl.id)}
                          className="hover:text-red-500 cursor-pointer"
                        >
                          {isIndo ? 'Hapus' : 'Delete'}
                        </button>
                      </div>

                      <p className="font-serif italic text-xs leading-relaxed border-l-2 border-[#8C3B45] pl-2.5">
                        «{hl.text}»
                      </p>

                      {hl.note && (
                        <p className="text-xs font-sans opacity-80 pt-1 border-t border-current/10">
                          <span className="font-semibold">{isIndo ? 'Catatan: ' : 'Note: '}</span>
                          {hl.note}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-current/15 text-center text-xs opacity-60">
              {highlightsForStory.length} {isIndo ? 'kutipan tersimpan' : 'saved passages'}
            </div>
          </div>
        </div>
      )}

      {/* Floating Selection Tooltip for Highlighting & Private Note */}
      {selectionRange && (
        <div
          className="absolute z-50 -translate-x-1/2 -translate-y-full bg-[#23201E] text-white p-2 rounded-xs shadow-2xl flex flex-col gap-2 animate-in fade-in duration-150"
          style={{
            left: `${selectionRange.x}px`,
            top: `${selectionRange.y}px`,
          }}
        >
          {!showNoteInput ? (
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-white/60 pl-1 font-mono">
                {isIndo ? 'Tandai:' : 'Highlight:'}
              </span>
              <button
                onClick={() => handleSaveHighlight('rose')}
                className="w-5 h-5 rounded-full bg-[#8C3B45] hover:scale-110 transition-transform cursor-pointer"
                title="Rose highlight"
              />
              <button
                onClick={() => handleSaveHighlight('amber')}
                className="w-5 h-5 rounded-full bg-[#B38E5A] hover:scale-110 transition-transform cursor-pointer"
                title="Amber highlight"
              />
              <button
                onClick={() => handleSaveHighlight('sepia')}
                className="w-5 h-5 rounded-full bg-[#73665F] hover:scale-110 transition-transform cursor-pointer"
                title="Sepia highlight"
              />
              <button
                onClick={() => setShowNoteInput(true)}
                className="text-[10px] uppercase tracking-wider text-white/90 hover:text-white px-2 py-0.5 border-l border-white/20 ml-1 cursor-pointer flex items-center gap-1"
              >
                <Lock className="w-3 h-3 text-[#B38E5A]" />
                <span>+ {isIndo ? 'Catatan Rahasia' : 'Private Note'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={isIndo ? 'Tulis renungan pribadi Anda (rahasia)...' : 'Write private thought...'}
                className="text-xs bg-white/10 text-white px-2 py-1 rounded-xs outline-none border border-white/20 w-48 placeholder:text-white/40"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveHighlight('rose');
                }}
              />
              <button
                onClick={() => handleSaveHighlight('rose')}
                className="px-2.5 py-1 bg-[#8C3B45] text-white text-[10px] uppercase tracking-wider rounded-xs font-semibold cursor-pointer"
              >
                {isIndo ? 'Simpan' : 'Save'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. The Physical Novel Reading Body */}
      <main
        onClick={() => setShowControls((prev) => !prev)}
        className="max-w-5xl mx-auto px-6 py-24 sm:py-28"
      >
        <article className={`${widthClasses[lineWidth]} mx-auto`}>
          {/* Chapter Opening Headpiece */}
          <div className="text-center mb-16 pb-10 border-b border-current/15">
            <span className="text-xs uppercase tracking-[0.3em] opacity-60 block mb-3 font-sans">
              {isIndo ? 'Bab' : 'Chapter'} {currentChapter.number}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight mb-4">
              {displayChapterTitle}
            </h1>
            <div className="w-8 h-[1px] bg-[#B38E5A] mx-auto opacity-70 my-4" />
            <p className="text-xs uppercase tracking-[0.2em] opacity-50 font-sans">
              {displayTitle} · {story.author}
            </p>
          </div>

          {/* Chapter Prose with Drop Cap */}
          <div
            ref={contentRef}
            className={`font-serif ${fontSizeClasses[fontSize]} space-y-7 tracking-normal text-justify-left`}
          >
            {displayParagraphs.map((p, index) => {
              if (index === 0) {
                return (
                  <p
                    key={index}
                    className="first-letter:text-6xl first-letter:font-serif first-letter:font-light first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#8C3B45]"
                  >
                    {p}
                  </p>
                );
              }

              return <p key={index}>{p}</p>;
            })}
          </div>

          {/* End of Chapter Colophon Ornament */}
          <div className="my-20 text-center">
            <div className="inline-flex items-center gap-4 opacity-40">
              <span className="w-12 h-[1px] bg-current" />
              <span className="font-serif italic text-sm">
                {isIndo ? 'Akhir Bab' : 'Fin de chapitre'}
              </span>
              <span className="w-12 h-[1px] bg-current" />
            </div>
          </div>

          {/* ============================================================== */}
          {/* CHAPTER NAVIGATION FOOTER: PREVIOUS | CHAPTER LIST | NEXT      */}
          {/* ============================================================== */}
          <div className="pt-8 border-t border-current/15 flex items-center justify-between gap-2">
            {currentChapterIndex > 0 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectChapter(currentChapterIndex - 1);
                }}
                className="group flex items-center gap-2 text-xs uppercase tracking-[0.18em] opacity-75 hover:opacity-100 transition-opacity cursor-pointer font-medium"
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>{isIndo ? '← BAB SEBELUMNYA' : '← PREVIOUS CHAPTER'}</span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowChaptersDrawer(true);
              }}
              className="px-3.5 py-1.5 border border-current/25 hover:border-current/60 text-[11px] uppercase tracking-[0.2em] font-medium rounded-xs transition-colors cursor-pointer"
            >
              {isIndo ? 'DAFTAR BAB' : 'CHAPTER LIST'}
            </button>

            {currentChapterIndex < story.chapters.length - 1 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectChapter(currentChapterIndex + 1);
                }}
                className="group flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-medium opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <span>{isIndo ? 'BAB SELANJUTNYA →' : 'NEXT CHAPTER →'}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hasAutoFinishedRef.current = true;
                  setHasFinishedStory(true);
                  setIsFinishedMarked(true);
                  onMarkFinished?.(story.id);
                  setTimeout(() => {
                    endSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 60);
                }}
                className="px-5 py-2.5 bg-[#8C3B45] hover:bg-[#6E2B34] text-white text-xs uppercase tracking-[0.18em] font-medium cursor-pointer rounded-xs transition-colors shadow-xs"
              >
                {isIndo ? 'SELESAIKAN CERITA' : 'FINISH STORY'}
              </button>
            )}
          </div>

          {/* ============================================================== */}
          {/* READING COMPLETION SCREEN - SIMPLE, NO GREEN, 3D CHARACTER     */}
          {/* ============================================================== */}
          {isFinalChapter && hasFinishedStory && (
            <div ref={endSectionRef} className="mt-14 animate-in fade-in duration-300">
              <section className="p-6 sm:p-10 border border-[#E8DFD0] bg-[#FAF7F2] text-[#23201E] rounded-xs text-center shadow-md">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#8C7E78] block mb-2 font-mono">
                  COLOPHON · {isIndo ? 'TAMAT' : 'THE END'}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-light mb-2 text-[#23201E]">
                  {isIndo ? 'TAMAT' : 'THE END'}
                </h2>
                <p className="font-serif italic text-base opacity-85 mb-3 max-w-md mx-auto text-[#584D47]">
                  {isIndo
                    ? `Anda telah menamatkan membaca «${displayTitle}» oleh ${story.author}.`
                    : `You have completed «${displayTitle}» by ${story.author}.`}
                </p>

                {/* 3D INTERACTIVE CHARMING THANK-YOU MASCOT CHARACTER */}
                <ThankYouCharacter3D
                  storyTitle={displayTitle}
                  authorName={story.author}
                  language={language}
                />

                {/* Action Buttons: Clean, Simple, NO GREEN BACKGROUND */}
                <div className="flex flex-wrap items-center justify-center gap-3 mb-6 mt-4">
                  {/* Add to Finished / Tandai Selesai */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFinishedMarked(true);
                      onMarkFinished?.(story.id);
                    }}
                    className={`px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium flex items-center gap-2 cursor-pointer rounded-xs transition-all ${
                      isFinishedMarked
                        ? 'bg-[#23201E] text-[#B38E5A] border border-[#B38E5A]'
                        : 'bg-[#8C3B45] hover:bg-[#6E2B34] text-white shadow-xs'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>
                      {isFinishedMarked
                        ? (isIndo ? '✓ Terselesaikan di Rak' : '✓ Added to Finished')
                        : (isIndo ? 'Tandai Selesai di Rak' : 'Add to Finished')}
                    </span>
                  </button>

                  {/* Leave a Review */}
                  {onOpenReviewModal && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenReviewModal(story);
                      }}
                      className="px-5 py-2.5 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.18em] font-medium flex items-center gap-1.5 cursor-pointer rounded-xs transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 text-[#C5A880]" />
                      <span>{isIndo ? 'Tulis Ulasan' : 'Leave a Review'}</span>
                    </button>
                  )}

                  {/* Return to Catalog / Home */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClose();
                    }}
                    className="px-5 py-2.5 border border-[#D5C9B8] hover:border-[#8C7E78] text-[#23201E] bg-white text-xs uppercase tracking-[0.18em] font-medium cursor-pointer rounded-xs transition-colors"
                  >
                    {isIndo ? 'Kembali ke Katalog' : 'Return to Catalog'}
                  </button>
                </div>
              </section>
            </div>
          )}
        </article>
      </main>
    </div>
  );
};
