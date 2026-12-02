import React, { useState } from 'react';
import { Story, ReadingProgress, Review, UserAccount } from '../types';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  Star,
  Clock,
  Calendar,
  Share2,
  UserPlus,
  UserCheck,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Eye,
  Trash2,
  Edit3,
} from 'lucide-react';

interface BookDetailPageProps {
  story: Story;
  readingProgress?: ReadingProgress;
  isSaved: boolean;
  isBookmarked?: boolean;
  onRead: (story: Story, chapterNum?: number) => void;
  onToggleSave: (story: Story) => void;
  onToggleBookmark?: (story: Story, chapterNum: number) => void;
  onAuthorClick?: (authorId: string) => void;
  onBack: () => void;
  language: 'en' | 'id';
  currentUser: UserAccount | null;
  isFollowingAuthor?: boolean;
  onToggleFollowAuthor?: (authorId: string) => void;
  onAddReview?: (storyId: string, rating: number, comment: string) => void;
  onDeleteReview?: (storyId: string, reviewId: string) => void;
  allStories: Story[];
  onOpenBookDetail?: (story: Story) => void;
  onRequireAuth?: (featureName: string) => void;
}

export const BookDetailPage: React.FC<BookDetailPageProps> = ({
  story,
  readingProgress,
  isSaved,
  isBookmarked,
  onRead,
  onToggleSave,
  onAuthorClick,
  onBack,
  language,
  currentUser,
  isFollowingAuthor = false,
  onToggleFollowAuthor,
  onAddReview,
  onDeleteReview,
  allStories,
  onOpenBookDetail,
  onRequireAuth,
}) => {
  const isIndo = language === 'id';
  const displayTitle = isIndo && story.titleId ? story.titleId : story.title;
  const displayDescription = isIndo && story.descriptionId ? story.descriptionId : story.description;
  const displayQuote = isIndo && story.featuredQuoteId ? story.featuredQuoteId : story.featuredQuote;

  // Review state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewTextInput, setReviewTextInput] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const hasProgress = readingProgress && readingProgress.percentage > 0;
  const resumeChapter = readingProgress?.currentChapter || 1;
  const progressPercent = readingProgress?.percentage || 0;

  const handleShare = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (e) {}
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth?.(isIndo ? 'Menulis Ulasan' : 'Leave a Review');
      return;
    }
    if (!reviewTextInput.trim()) return;

    if (onAddReview) {
      onAddReview(story.id, ratingInput, reviewTextInput.trim());
      setReviewTextInput('');
      setShowReviewForm(false);
    }
  };

  // Recommendations: stories with matching primaryCategory or mood
  const relatedStories = allStories
    .filter((s) => s.id !== story.id && (s.primaryCategory === story.primaryCategory || s.moods.some((m) => story.moods.includes(m))))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] paper-texture pb-28">
      {/* Top Breadcrumb & Return Bar */}
      <div className="border-b border-[#E8DFD0] bg-[#FAF7F2]/80 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-medium text-[#73665F] hover:text-[#23201E] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>{isIndo ? 'Kembali ke Katalog' : 'Back to Library'}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#73665F] hover:text-[#23201E] px-2.5 py-1 border border-[#D5C9B8] hover:border-[#8C7E78] transition-colors cursor-pointer rounded-xs"
              title="Share story link"
            >
              <Share2 className="w-3.5 h-3.5 text-[#8C7E78]" />
              <span className="hidden sm:inline">{copySuccess ? (isIndo ? 'Tersalin!' : 'Copied!') : (isIndo ? 'Bagikan' : 'Share')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Book Presentation Spread */}
      <div className="max-w-7xl mx-auto px-6 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Dominant Luxury Hardcover Cover (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
            <div className="relative group w-full max-w-[340px] sm:max-w-[380px] aspect-[2/3] rounded-[3px] overflow-hidden shadow-2xl border border-[#3E322C] bg-[#1E1917]">
              {/* Cover Image */}
              <img
                src={story.coverImage}
                alt={displayTitle}
                className="w-full h-full object-cover object-center filter contrast-[1.03] brightness-[0.98]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

              {/* French Hinge Channel Visual Accent */}
              <div
                className="absolute top-0 bottom-0 left-[16px] w-[3px] pointer-events-none z-20"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.1) 40%, rgba(255,255,255,0.18) 70%, rgba(0,0,0,0.4) 100%)',
                }}
              />

              {/* Cover Metadata Overlay */}
              <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none">
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#D8B4AF] block mb-1">
                  L’ÉCRIN ORIGINAL
                </span>
                <h2 className="font-serif text-2xl font-light leading-snug line-clamp-2">
                  {displayTitle}
                </h2>
                <p className="text-xs uppercase tracking-[0.18em] text-[#FAF7F2]/80 mt-1">
                  {story.author}
                </p>
              </div>
            </div>

            {/* Quick Spec Strip below Cover */}
            <div className="w-full max-w-[340px] sm:max-w-[380px] grid grid-cols-3 gap-2 mt-6 p-3 bg-[#F5F0EA] border border-[#E8DFD0] text-center text-xs">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-[#8C7E78] block">
                  {isIndo ? 'Durasi' : 'Read Time'}
                </span>
                <span className="font-serif font-medium text-[#23201E]">{story.readTime}</span>
              </div>
              <div className="border-x border-[#E8DFD0]">
                <span className="text-[9px] uppercase tracking-wider text-[#8C7E78] block">
                  {isIndo ? 'Total Bab' : 'Chapters'}
                </span>
                <span className="font-serif font-medium text-[#23201E]">{story.chapters.length}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider text-[#8C7E78] block">
                  {isIndo ? 'Penilaian' : 'Rating'}
                </span>
                <span className="font-serif font-medium text-[#8C3B45] flex items-center justify-center gap-1">
                  <Star className="w-3 h-3 fill-[#8C3B45]" />
                  <span>{story.rating.toFixed(1)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Details & Reading Controls (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col justify-start">
            {/* Kicker & Genre Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 bg-[#8C3B45]/10 text-[#8C3B45] border border-[#8C3B45]/30 text-[10px] uppercase tracking-[0.2em] font-medium rounded-xs">
                {story.primaryCategory}
              </span>
              {story.secondaryGenre && (
                <span className="px-2.5 py-0.5 bg-[#FAF7F2] text-[#73665F] border border-[#D5C9B8] text-[10px] uppercase tracking-[0.18em] rounded-xs">
                  {story.secondaryGenre}
                </span>
              )}
              <span className="text-[10px] uppercase tracking-widest text-[#8C7E78] ml-auto font-mono">
                {story.publicationDate || story.publishedYear || '2026'}
              </span>
            </div>

            {/* Primary Headline Title */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-[#23201E] tracking-tight leading-[1.12] mb-3">
              {displayTitle}
            </h1>

            {/* Author Credit with Follow Button */}
            <div className="flex flex-wrap items-center gap-3 pb-6 border-b border-[#E8DFD0] mb-6">
              <span className="text-xs uppercase tracking-[0.16em] text-[#73665F]">
                {isIndo ? 'Karya' : 'By'}
              </span>
              <button
                onClick={() => onAuthorClick?.(story.authorId)}
                className="font-serif text-lg text-[#23201E] hover:text-[#8C3B45] hover:underline transition-colors cursor-pointer"
              >
                {story.author}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    onRequireAuth?.(isIndo ? 'Mengikuti Penulis' : 'Follow Author');
                    return;
                  }
                  onToggleFollowAuthor?.(story.authorId);
                }}
                className={`ml-auto flex items-center gap-1.5 px-3 py-1 text-[11px] uppercase tracking-wider rounded-xs border transition-colors cursor-pointer ${
                  isFollowingAuthor
                    ? 'bg-[#3D5A45] text-white border-[#3D5A45]'
                    : 'bg-transparent text-[#73665F] border-[#D5C9B8] hover:border-[#8C7E78] hover:text-[#23201E]'
                }`}
              >
                {isFollowingAuthor ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{isIndo ? 'Mengikuti' : 'Following'}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isIndo ? 'Ikuti Penulis' : 'Follow Author'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Featured Pull Quote Callout */}
            {displayQuote && (
              <div className="border-l-2 border-[#8C3B45] pl-4 py-2 my-2 bg-[#8C3B45]/5 rounded-r-xs">
                <blockquote className="font-serif italic text-sm sm:text-base text-[#4A3D36] leading-relaxed">
                  «{displayQuote}»
                </blockquote>
              </div>
            )}

            {/* Synopsis Description */}
            <div className="mt-4 mb-8">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-2 font-mono">
                {isIndo ? 'SINOPSIS LENGKAP' : 'SYNOPSIS'}
              </span>
              <p className="text-sm sm:text-base leading-relaxed text-[#4A3D36] font-light">
                {displayDescription}
              </p>
              {story.synopsis && story.synopsis !== story.description && (
                <p className="text-sm leading-relaxed text-[#5C4F48] font-light mt-3">
                  {isIndo && story.synopsisId ? story.synopsisId : story.synopsis}
                </p>
              )}
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-[#E8DFD0]">
              <button
                onClick={() => onRead(story, resumeChapter)}
                className="flex-1 py-3.5 px-6 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2.5 transition-all shadow-sm hover:shadow active:scale-[0.99] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#C5A880]" />
                <span>
                  {hasProgress
                    ? isIndo
                      ? `Lanjutkan (Bab ${resumeChapter} · ${progressPercent}%)`
                      : `Continue Reading (Ch. ${resumeChapter} · ${progressPercent}%)`
                    : isIndo
                    ? 'Mulai Membaca'
                    : 'Start Reading'}
                </span>
              </button>

              <button
                onClick={() => onToggleSave(story)}
                className={`py-3.5 px-5 border text-xs uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-xs ${
                  isSaved
                    ? 'border-[#3D5A45] bg-[#3D5A45]/10 text-[#3D5A45]'
                    : 'border-[#D5C9B8] hover:border-[#8C7E78] text-[#23201E] bg-white/70'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isIndo ? 'Di Rak Buku' : 'In Library'}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>{isIndo ? 'Simpan' : 'Save'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* CHAPTERS INDEX SECTION                                         */}
        {/* ============================================================== */}
        <section className="mt-20 pt-10 border-t border-[#E8DFD0]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-1">
                {isIndo ? 'DAFTAR ISI CERITA' : 'TABLE OF CONTENTS'}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#23201E] font-light">
                {isIndo ? 'Daftar Bab' : 'Chapters'}
              </h3>
            </div>
            <span className="text-xs text-[#73665F]">
              {story.chapters.length} {isIndo ? 'Bab Tersedia' : 'Chapters Available'}
            </span>
          </div>

          <div className="divide-y divide-[#E8DFD0] border-y border-[#E8DFD0] bg-[#FAF7F2]">
            {story.chapters.map((ch, idx) => {
              const chTitle = isIndo && ch.titleId ? ch.titleId : ch.title;
              const isCurrent = readingProgress?.currentChapter === ch.number;

              return (
                <div
                  key={ch.number || idx}
                  onClick={() => onRead(story, ch.number)}
                  className="py-4 px-3 sm:px-6 flex items-center justify-between hover:bg-[#F2ECE1] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs text-[#8C7E78] w-6">
                      {String(ch.number).padStart(2, '0')}
                    </span>
                    <div>
                      <h4 className="font-serif text-base text-[#23201E] group-hover:text-[#8C3B45] transition-colors">
                        {chTitle}
                      </h4>
                      <span className="text-[11px] text-[#8C7E78] font-sans">
                        {ch.readTime || '8 min read'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isCurrent && (
                      <span className="text-[10px] uppercase tracking-wider text-[#8C3B45] font-semibold bg-[#8C3B45]/10 px-2 py-0.5 rounded-xs">
                        {isIndo ? 'Sedang Dibaca' : 'Current'}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#A6998E] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================== */}
        {/* REVIEWS & RATINGS SECTION                                      */}
        {/* ============================================================== */}
        <section className="mt-20 pt-10 border-t border-[#E8DFD0]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-1">
                {isIndo ? 'SUARA PEMBACA' : 'READER VOICES'}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#23201E] font-light">
                {isIndo ? 'Ulasan & Penilaian' : 'Reviews & Ratings'}
              </h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="flex text-[#8C3B45]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(story.rating) ? 'fill-[#8C3B45]' : 'text-[#D5C9B8]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-serif text-lg font-medium">{story.rating.toFixed(1)}</span>
                <span className="text-xs text-[#73665F]">({story.reviews.length} {isIndo ? 'ulasan' : 'reviews'})</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    onRequireAuth?.(isIndo ? 'Tulis Ulasan' : 'Write Review');
                  } else {
                    setShowReviewForm(!showReviewForm);
                  }
                }}
                className="px-4 py-2 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-wider font-semibold rounded-xs transition-colors cursor-pointer"
              >
                {showReviewForm ? (isIndo ? 'Batal' : 'Cancel') : (isIndo ? 'Tulis Ulasan' : 'Write a Review')}
              </button>
            </div>
          </div>

          {/* Form to leave review */}
          {showReviewForm && (
            <form onSubmit={handleReviewSubmit} className="mb-10 p-6 bg-[#F5F0EA] border border-[#E8DFD0] rounded-xs animate-in fade-in duration-200">
              <h4 className="font-serif text-lg text-[#23201E] mb-3">
                {isIndo ? 'Bagikan Kesan Membaca Anda' : 'Share Your Reading Experience'}
              </h4>

              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-[#73665F] uppercase tracking-wider">{isIndo ? 'Bintang:' : 'Rating:'}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className="p-1 cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= ratingInput ? 'fill-[#8C3B45] text-[#8C3B45]' : 'text-[#D5C9B8]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                required
                rows={3}
                value={reviewTextInput}
                onChange={(e) => setReviewTextInput(e.target.value)}
                placeholder={isIndo ? 'Tuliskan kesan membaca Anda yang bermakna...' : 'Write an authentic reflection on this story...'}
                className="w-full bg-white border border-[#D5C9B8] p-3 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />

              <div className="flex justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 border border-[#D5C9B8] text-xs uppercase tracking-wider text-[#73665F]"
                >
                  {isIndo ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
                >
                  {isIndo ? 'Kirim Ulasan' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}

          {/* Reviews list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {story.reviews.map((rev) => (
              <div key={rev.id} className="p-6 bg-[#FAF7F2] border border-[#E8DFD0] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=60&q=80'}
                        alt={rev.userName}
                        className="w-7 h-7 rounded-full object-cover border border-[#D5C9B8]"
                      />
                      <div>
                        <span className="font-serif text-sm font-medium text-[#23201E] block leading-tight">
                          {rev.userName}
                        </span>
                        <span className="text-[10px] text-[#8C7E78] font-sans">
                          {rev.date}
                        </span>
                      </div>
                    </div>

                    <div className="flex text-[#8C3B45]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? 'fill-[#8C3B45]' : 'text-[#D5C9B8]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="font-serif italic text-xs leading-relaxed text-[#4A3D36]">
                    «{rev.content}»
                  </p>
                </div>

                {currentUser && currentUser.username === rev.userHandle?.replace('@', '') && (
                  <div className="pt-3 mt-3 border-t border-[#E8DFD0] flex justify-end">
                    <button
                      type="button"
                      onClick={() => onDeleteReview?.(story.id, rev.id)}
                      className="text-[10px] text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{isIndo ? 'Hapus Ulasan' : 'Delete'}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================== */}
        {/* RECOMMENDATION CURATION: BECAUSE YOU READ...                   */}
        {/* ============================================================== */}
        {relatedStories.length > 0 && (
          <section className="mt-20 pt-10 border-t border-[#E8DFD0]">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-1">
              {isIndo ? 'KURASI SERUPA' : 'EDITORIAL COMPANIONS'}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#23201E] font-light mb-8">
              {isIndo ? `Karena Anda Menyukai «${displayTitle}»` : `Because You Looked At «${displayTitle}»`}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedStories.map((rel) => {
                const relTitle = isIndo && rel.titleId ? rel.titleId : rel.title;
                return (
                  <div
                    key={rel.id}
                    onClick={() => {
                      onOpenBookDetail?.(rel);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group bg-[#F5F0EA] border border-[#E8DFD0] p-4 flex flex-col justify-between hover:border-[#D5C9B8] transition-all cursor-pointer"
                  >
                    <div className="aspect-[3/4] relative overflow-hidden bg-[#241E1C] mb-3 rounded-xs">
                      <img
                        src={rel.coverImage}
                        alt={relTitle}
                        className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-[#8C7E78]">
                        {rel.primaryCategory}
                      </span>
                      <h4 className="font-serif text-base font-normal text-[#23201E] group-hover:text-[#8C3B45] transition-colors line-clamp-1">
                        {relTitle}
                      </h4>
                      <p className="text-[11px] text-[#73665F] font-sans">
                        {rel.author}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
