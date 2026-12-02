import React, { useState, useMemo, useEffect } from 'react';
import { Story, Review, User } from '../types';
import { AUTHORS } from '../data/stories';
import { Heart, UserCheck, UserPlus } from 'lucide-react';

interface CommunityPageProps {
  stories: Story[];
  onRead: (story: Story) => void;
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
  currentUser?: User | null;
  followedAuthorIds?: Set<string>;
  onToggleFollowAuthor?: (authorId: string) => void;
  onAddReview?: (storyId: string, rating: number, comment: string) => void;
  onRequireAuth?: (feature: string) => void;
}

export const CommunityPage: React.FC<CommunityPageProps> = ({
  stories,
  onRead,
  onAuthorClick,
  language = 'en',
  currentUser,
  followedAuthorIds,
  onToggleFollowAuthor,
  onAddReview,
  onRequireAuth,
}) => {
  const isIndo = language === 'id';

  const [localFollowedAuthors, setLocalFollowedAuthors] = useState<Set<string>>(
    new Set(['clemence-roy'])
  );
  const effectiveFollowedAuthors = followedAuthorIds ?? localFollowedAuthors;

  const [likedReviews, setLikedReviews] = useState<Set<string>>(new Set());

  // New Reader Reaction Form State
  const [selectedStoryId, setSelectedStoryId] = useState(stories[0]?.id || '');
  const [authorNameInput, setAuthorNameInput] = useState('');
  const [reactionInput, setReactionInput] = useState('');
  const [ratingInput, setRatingInput] = useState(5);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  useEffect(() => {
    if (stories.length > 0 && !stories.some((s) => s.id === selectedStoryId)) {
      setSelectedStoryId(stories[0].id);
    }
  }, [stories, selectedStoryId]);

  // Derive reviews dynamically from global stories so BookDetailPage and CommunityPage stay in sync
  const allReviews = useMemo(() => {
    const list: (Review & { storyTitle: string; storyTitleId?: string; storyId: string; storyCover: string })[] = [];
    stories.forEach((s) => {
      (s.reviews || []).forEach((r) => {
        const likeDelta = likedReviews.has(r.id) ? 1 : 0;
        list.push({
          ...r,
          likes: (r.likes || 0) + likeDelta,
          storyTitle: s.title,
          storyTitleId: s.titleId,
          storyId: s.id,
          storyCover: s.coverImage,
        });
      });
    });
    return list;
  }, [stories, likedReviews]);

  const toggleFollowAuthor = (id: string) => {
    if (onToggleFollowAuthor) {
      onToggleFollowAuthor(id);
      return;
    }
    setLocalFollowedAuthors((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleLikeReview = (reviewId: string) => {
    setLikedReviews((prev) => {
      const next = new Set(prev);
      if (next.has(reviewId)) {
        next.delete(reviewId);
      } else {
        next.add(reviewId);
      }
      return next;
    });
  };

  const handleOpenSubmitModal = () => {
    if (!currentUser && onRequireAuth) {
      onRequireAuth(isIndo ? 'Menulis Ulasan Pembaca' : 'Leave a Reader Note');
      return;
    }
    if (currentUser && !authorNameInput) {
      setAuthorNameInput(currentUser.name);
    }
    setShowSubmitModal(true);
  };

  const handlePostReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reactionInput.trim()) return;

    const targetStory = stories.find((s) => s.id === selectedStoryId) || stories[0];
    if (!targetStory) return;

    if (onAddReview && currentUser) {
      onAddReview(targetStory.id, ratingInput, reactionInput.trim());
    }
    setReactionInput('');
    setAuthorNameInput('');
    setShowSubmitModal(false);
  };

  return (
    <div className="pb-24">
      {/* Community Marquee */}
      <section className="pt-16 pb-12 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] tracking-[0.28em] uppercase text-[#8C7E78] block mb-2">
              {isIndo ? 'Salon Sastra L’ÉCRIN' : 'The Reading Salons'}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#23201E] tracking-tight">
              {isIndo ? 'Kesan & Catatan Pembaca' : 'Reader Impressions'}
            </h1>
          </div>
          <button
            onClick={handleOpenSubmitModal}
            className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
          >
            {isIndo ? 'Tulis Ulasan Anda' : 'Leave a Reader Note'}
          </button>
        </div>
      </section>

      {/* Main Community Grid: Quotes Wall & Author Guild */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Reader Reactions & Reviews Wall (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="pb-3 border-b border-[#E8DFD0] flex justify-between items-end">
            <h3 className="font-serif text-2xl font-light text-[#23201E]">
              {isIndo ? `Catatan Pembaca Terbaru (${allReviews.length})` : `Recent Reader Notes (${allReviews.length})`}
            </h3>
            <span className="text-xs uppercase tracking-[0.18em] text-[#8C7E78]">
              {isIndo ? 'Ungkapan Murni Pecinta Cerita' : 'Unfiltered Literary Reactions'}
            </span>
          </div>

          <div className="space-y-6">
            {allReviews.map((rev) => {
              const story = stories.find((s) => s.id === rev.storyId);
              const isLiked = likedReviews.has(rev.id);
              const currentStoryTitle = isIndo
                ? (rev.storyTitleId || (story?.titleId) || rev.storyTitle)
                : rev.storyTitle;

              return (
                <article
                  key={rev.id}
                  className="p-8 bg-[#FAF7F2] border border-[#E8DFD0] transition-all hover:border-[#D5C9B8]"
                >
                  {/* Referenced Story Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD0]/60 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-12 bg-[#2A2220] rounded-[1px] overflow-hidden flex-shrink-0">
                        <img
                          src={rev.storyCover}
                          alt={currentStoryTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C7E78] block">
                          {isIndo ? 'Membaca Novel' : 'Response to'}
                        </span>
                        <h4
                          onClick={() => story && onRead(story)}
                          className="font-serif text-base font-medium text-[#23201E] hover:text-[#8C3B45] cursor-pointer"
                        >
                          {currentStoryTitle}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono text-[#B38E5A]">
                        {'★'.repeat(rev.rating)}
                      </span>
                      <span className="text-[10px] text-[#A6998E] block">{rev.date}</span>
                    </div>
                  </div>

                  {/* Review Content in Editorial Italic Quote */}
                  <p className="font-serif text-xl sm:text-2xl text-[#23201E] italic leading-relaxed mb-6">
                    {rev.content}
                  </p>

                  {/* Reader Attribution & Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#E8DFD0]/60 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#23201E]">{rev.userName}</span>
                      <span className="text-[#8C7E78] font-mono text-[11px]">
                        {rev.userHandle}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleLikeReview(rev.id)}
                        className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isLiked ? 'text-[#8C3B45]' : 'text-[#8C7E78] hover:text-[#23201E]'
                        }`}
                        title={isIndo ? 'Sukai ulasan ini' : 'Like impression'}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                        <span className="font-mono text-xs">{rev.likes}</span>
                      </button>

                      {story && (
                        <button
                          onClick={() => onRead(story)}
                          className="text-[#8C7E78] hover:text-[#23201E] uppercase tracking-wider text-[11px] cursor-pointer"
                        >
                          {isIndo ? 'Buka Novel →' : 'Open Novel →'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right: Featured Authors Guild (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          <div className="pb-3 border-b border-[#E8DFD0]">
            <h3 className="font-serif text-2xl font-light text-[#23201E]">
              {isIndo ? 'Persatuan Penulis' : 'The Author Guild'}
            </h3>
            <span className="text-xs uppercase tracking-[0.18em] text-[#8C7E78]">
              {isIndo ? 'Penulis Orisinal L’ÉCRIN' : 'Writers of L’ÉCRIN'}
            </span>
          </div>

          <div className="space-y-5">
            {Object.values(AUTHORS).map((author) => {
              const isFollowed = effectiveFollowedAuthors.has(author.id);
              return (
                <div
                  key={author.id}
                  className="p-6 bg-[#F6F1EA] border border-[#E8DFC8] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4
                        onClick={() => onAuthorClick?.(author.id)}
                        className="font-serif text-xl font-medium text-[#23201E] hover:text-[#8C3B45] cursor-pointer"
                      >
                        {author.name}
                      </h4>
                      <span className="text-[10px] uppercase tracking-widest text-[#8C7E78]">
                        {author.location}
                      </span>
                    </div>

                    <p className="text-xs text-[#584D47] font-light leading-relaxed mb-4">
                      {author.bio}
                    </p>

                    <blockquote className="font-serif italic text-xs text-[#73665F] pl-3 border-l border-[#B38E5A] mb-4">
                      «{author.notableQuote}»
                    </blockquote>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E8DFC8] text-xs">
                    <span className="text-[11px] text-[#8C7E78] font-mono">
                      {(author.followers + (isFollowed ? 1 : 0)).toLocaleString()} {isIndo ? 'Pembaca' : 'Readers'}
                    </span>
                    <button
                      onClick={() => toggleFollowAuthor(author.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-wider font-medium border transition-colors cursor-pointer ${
                        isFollowed
                          ? 'border-[#8C3B45] bg-[#8C3B45]/10 text-[#8C3B45]'
                          : 'border-[#23201E] text-[#23201E] hover:bg-[#23201E] hover:text-white'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <UserCheck className="w-3 h-3" />
                          <span>{isIndo ? 'Mengikuti' : 'Following'}</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          <span>{isIndo ? 'Ikuti' : 'Follow'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal for Leaving a Reader Note */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-[#FAF7F2] border border-[#E8DFD0] p-8 max-w-lg w-full shadow-2xl relative">
            <div className="flex justify-between items-center pb-4 border-b border-[#E8DFD0] mb-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C7E78] block">
                  {isIndo ? 'Ruang Salon Sastra' : 'Literary Salon'}
                </span>
                <h3 className="font-serif text-2xl font-light text-[#23201E]">
                  {isIndo ? 'Tulis Ulasan & Kesan Membaca' : 'Leave a Reader Impression'}
                </h3>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-[#8C7E78] hover:text-[#23201E] text-sm uppercase tracking-wider cursor-pointer"
              >
                {isIndo ? 'Tutup' : 'Close'}
              </button>
            </div>

            <form onSubmit={handlePostReview} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-[#8C7E78] block mb-1">
                  {isIndo ? 'Pilih novel yang Anda baca:' : 'Which novel did you read?'}
                </label>
                <select
                  value={selectedStoryId}
                  onChange={(e) => setSelectedStoryId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#DCD3C5] text-xs font-serif text-[#23201E] focus:outline-none focus:border-[#8C3B45]"
                >
                  {stories.map((s) => {
                    const sTitle = isIndo ? (s.titleId || s.title) : s.title;
                    return (
                      <option key={s.id} value={s.id}>
                        {sTitle} ({isIndo ? 'oleh' : 'by'} {s.author})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-[#8C7E78] block mb-1">
                  {isIndo ? 'Nama Anda atau Nama Pena:' : 'Your Name or Moniker'}
                </label>
                <input
                  type="text"
                  value={authorNameInput}
                  onChange={(e) => setAuthorNameInput(e.target.value)}
                  placeholder={isIndo ? 'Contoh: Pembaca dari Kelas 304' : 'e.g. Reader from Room 304'}
                  className="w-full p-2.5 bg-white border border-[#DCD3C5] text-xs text-[#23201E] focus:outline-none focus:border-[#8C3B45]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-[#8C7E78] block mb-1">
                  {isIndo ? 'Kesan Membaca (Kutipan atau kalimat yang membekas di hati):' : 'Your Impression (What lingered in your thoughts?)'}
                </label>
                <textarea
                  rows={4}
                  value={reactionInput}
                  onChange={(e) => setReactionInput(e.target.value)}
                  placeholder={
                    isIndo
                      ? 'Contoh: Cerita ini terasa seperti mengayuh sepeda pulang sekolah di bawah gerimis senja yang damai...'
                      : 'e.g. This chapter felt like walking home under the first snow after school...'
                  }
                  className="w-full p-2.5 bg-white border border-[#DCD3C5] text-sm font-serif text-[#23201E] focus:outline-none focus:border-[#8C3B45]"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#E8DFD0]">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRatingInput(star)}
                      className={`text-sm cursor-pointer ${
                        star <= ratingInput ? 'text-[#B38E5A]' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-[0.2em] font-medium cursor-pointer"
                >
                  {isIndo ? 'Terbitkan Ulasan' : 'Publish Impression'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
