import React from 'react';
import { Author, Story } from '../types';
import { X, UserPlus, UserCheck, Star, Sparkles, BookOpen } from 'lucide-react';

interface AuthorModalProps {
  author: Author | null;
  onClose: () => void;
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  language?: 'en' | 'id';
  isFollowing?: boolean;
  onToggleFollow?: (authorId: string) => void;
}

export const AuthorModal: React.FC<AuthorModalProps> = ({
  author,
  onClose,
  stories,
  onRead,
  onOpenBookDetail,
  language = 'en',
  isFollowing = false,
  onToggleFollow,
}) => {
  const isIndo = language === 'id';

  if (!author) return null;

  const authorStories = stories.filter(
    (s) => s.authorId === author.id || s.author.toLowerCase() === author.name.toLowerCase()
  );

  const latestStory = authorStories[0];
  const popularStories = [...authorStories].sort((a, b) => b.rating - a.rating);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-3xl shadow-2xl p-6 sm:p-9 relative max-h-[92vh] overflow-y-auto paper-texture">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Author Bio Header with Profile Image */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-8 border-b border-[#E8DFD0] mb-8">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#D5C9B8] shrink-0 bg-[#241E1C]">
              <img
                src={
                  author.avatar ||
                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
                }
                alt={author.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1 font-mono">
                {isIndo ? 'MONOGRAF PENULIS' : 'AUTHOR MONOGRAPH'} · {author.location}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#23201E] tracking-tight mb-2">
                {author.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#584D47] font-light max-w-lg leading-relaxed mb-3">
                {author.bio}
              </p>
              <div className="border-l-2 border-[#B38E5A] pl-3 py-0.5">
                <p className="font-serif italic text-xs text-[#73665F]">
                  «{author.notableQuote}»
                </p>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0 pt-2 sm:pt-0">
            <span className="font-mono text-xs text-[#8C7E78]">
              {(author.followers + (isFollowing ? 1 : 0)).toLocaleString()} {isIndo ? 'Pengikut' : 'Followers'}
            </span>
            <button
              type="button"
              onClick={() => onToggleFollow?.(author.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border transition-colors cursor-pointer rounded-xs ${
                isFollowing
                  ? 'border-[#3D5A45] bg-[#3D5A45] text-white'
                  : 'border-[#23201E] bg-[#23201E] text-white hover:bg-[#362B28]'
              }`}
            >
              {isFollowing ? (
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
        </div>

        {/* Latest From This Author Feature */}
        {latestStory && (
          <div className="mb-8 p-5 bg-[#F5F0EA] border border-[#E8DFD0] rounded-xs flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 aspect-[3/4] bg-[#2A2220] rounded-xs overflow-hidden shrink-0 shadow-sm">
                <img
                  src={latestStory.coverImage}
                  alt={latestStory.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-[0.24em] text-[#8C3B45] font-semibold flex items-center gap-1 mb-0.5">
                  <Sparkles className="w-3 h-3" />
                  <span>{isIndo ? 'KARYA TERBARU PENULIS' : 'LATEST FROM THIS AUTHOR'}</span>
                </span>
                <h4 className="font-serif text-lg text-[#23201E] font-medium">
                  {isIndo && latestStory.titleId ? latestStory.titleId : latestStory.title}
                </h4>
                <p className="text-xs text-[#73665F] font-sans">
                  {latestStory.primaryCategory} · {latestStory.readTime}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBookDetail?.(latestStory);
                }}
                className="flex-1 sm:flex-initial px-4 py-2 border border-[#D5C9B8] hover:border-[#8C7E78] text-xs uppercase tracking-wider font-medium text-[#23201E] bg-white cursor-pointer rounded-xs"
              >
                {isIndo ? 'Lihat Detail' : 'View Detail'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRead(latestStory);
                }}
                className="flex-1 sm:flex-initial px-4 py-2 bg-[#23201E] hover:bg-[#362B28] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer rounded-xs"
              >
                {isIndo ? 'Baca' : 'Read'}
              </button>
            </div>
          </div>
        )}

        {/* Published Works by Author */}
        <div>
          <h4 className="font-serif text-2xl font-light text-[#23201E] mb-5">
            {isIndo
              ? `Koleksi Terbitan (${authorStories.length})`
              : `Published Editions (${authorStories.length})`}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {popularStories.map((story) => {
              const sTitle = isIndo && story.titleId ? story.titleId : story.title;
              return (
                <div
                  key={story.id}
                  onClick={() => {
                    onClose();
                    onOpenBookDetail ? onOpenBookDetail(story) : onRead(story);
                  }}
                  className="group cursor-pointer p-4 bg-[#F5F0EA] border border-[#E8DFD0] hover:border-[#D5C9B8] transition-all flex flex-col justify-between"
                >
                  <div className="aspect-[3/4] bg-[#2A2220] rounded-xs overflow-hidden mb-3 shadow-xs">
                    <img
                      src={story.coverImage}
                      alt={sTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-[0.2em] text-[#8C7E78] block mb-1">
                      {story.genre}
                    </span>
                    <h5 className="font-serif text-base font-normal text-[#23201E] group-hover:text-[#8C3B45] transition-colors leading-snug line-clamp-1">
                      {sTitle}
                    </h5>
                    <p className="text-[11px] text-[#73665F] mt-1 font-mono flex items-center justify-between">
                      <span className="text-[#8C3B45] flex items-center gap-1">
                        <Star className="w-3 h-3 fill-[#8C3B45]" />
                        <span>{story.rating.toFixed(1)}</span>
                      </span>
                      <span>{story.readTime}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
