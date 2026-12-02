import React from 'react';
import { Story } from '../types';
import { Bookmark, Clock, Star } from 'lucide-react';

interface StoryCardProps {
  story: Story;
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  isSaved: boolean;
  variant?: 'portrait' | 'compact' | 'featured-horizontal';
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
}

export const StoryCard: React.FC<StoryCardProps> = ({
  story,
  onRead,
  onOpenBookDetail,
  onToggleSave,
  isSaved,
  variant = 'portrait',
  onAuthorClick,
  language = 'en',
}) => {
  const displayTitle = language === 'id' ? (story.titleId || story.title) : story.title;
  const displayDescription = language === 'id' ? (story.descriptionId || story.description) : story.description;
  const isIndo = language === 'id';

  const handleCardClick = () => {
    if (onOpenBookDetail) {
      onOpenBookDetail(story);
    } else {
      onRead(story);
    }
  };

  if (variant === 'featured-horizontal') {
    return (
      <div className="group grid grid-cols-1 md:grid-cols-12 gap-6 p-6 bg-[#F5F0EA] border border-[#E8DFD0] hover:border-[#D5C9B8] transition-all duration-300">
        <div
          onClick={handleCardClick}
          className="md:col-span-4 aspect-[3/4] relative overflow-hidden bg-[#2A2220] cursor-pointer shadow-md rounded-[2px]"
        >
          <img
            src={story.coverImage}
            alt={displayTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>

        <div className="md:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 text-xs uppercase tracking-[0.2em] text-[#8C7E78]">
              <span>{story.primaryCategory}</span>
              <span className="font-mono text-[#B38E5A]">★ {story.rating.toFixed(2)}</span>
            </div>

            <h3
              onClick={() => onRead(story)}
              className="font-serif text-2xl lg:text-3xl font-normal text-[#23201E] group-hover:text-[#8C3B45] transition-colors cursor-pointer mb-2 leading-snug"
            >
              {displayTitle}
            </h3>

            <p className="text-xs uppercase tracking-[0.16em] text-[#8C7E78] mb-3">
              {isIndo ? 'Oleh ' : 'By '}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAuthorClick?.(story.authorId);
                }}
                className="text-[#23201E] hover:underline"
              >
                {story.author}
              </button>
            </p>

            <p className="text-[#584D47] text-sm leading-relaxed font-light line-clamp-3 mb-4">
              {displayDescription}
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#E8DFD0] text-xs">
            <span className="text-[#8C7E78] tracking-wider uppercase">{story.readTime}</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onToggleSave(story)}
                className={`p-1.5 transition-colors ${
                  isSaved ? 'text-[#8C3B45]' : 'text-[#8C7E78] hover:text-[#23201E]'
                }`}
                title={isSaved ? (isIndo ? 'Hapus dari koleksi' : 'Remove from library') : (isIndo ? 'Simpan ke koleksi' : 'Save to library')}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={() => onRead(story)}
                className="px-4 py-2 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
              >
                {isIndo ? 'Baca' : 'Read'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col justify-between">
      {/* Book Cover Container with Book Binding Feel */}
      <div
        onClick={handleCardClick}
        className="relative aspect-[3/4] overflow-hidden rounded-[2px] bg-[#2A2220] shadow-md group-hover:shadow-xl transition-all duration-400 cursor-pointer border border-[#E0D5C5]"
      >
        <img
          src={story.coverImage}
          alt={displayTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-104 transition-transform duration-600 ease-out"
        />

        {/* Realistic spine hinge shadow */}
        <div className="absolute top-0 bottom-0 left-0 w-3 bg-gradient-to-r from-black/45 via-black/15 to-transparent pointer-events-none" />

        {/* Text scrim overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 opacity-90 group-hover:opacity-95 transition-opacity" />

        {/* Cover typography */}
        <div className="absolute inset-0 p-5 flex flex-col justify-between text-[#FAF7F2]">
          <div className="text-[9px] uppercase tracking-[0.24em] text-[#D8B4AF]">
            L’ÉCRIN
          </div>

          <div>
            <div className="w-5 h-[1px] bg-[#B38E5A] mb-2" />
            <h4 className="font-serif text-lg lg:text-xl font-normal leading-tight text-white mb-1">
              {displayTitle}
            </h4>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#FAF7F2]/80 font-sans font-light">
              {story.author}
            </p>
          </div>
        </div>

        {/* Quick Save Bookmark button on cover hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(story);
          }}
          className={`absolute top-3 right-3 p-2 rounded-sm backdrop-blur-sm transition-all duration-200 ${
            isSaved
              ? 'bg-[#8C3B45] text-white'
              : 'bg-black/30 hover:bg-black/60 text-white/80 opacity-0 group-hover:opacity-100'
          }`}
          title={isSaved ? (isIndo ? 'Tersimpan di Koleksi' : 'In Library') : (isIndo ? 'Simpan Cerita' : 'Save Story')}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Unboxed Editorial Metadata beneath cover */}
      <div className="mt-4 flex flex-col">
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#8C7E78] mb-1.5">
          <span>{story.primaryCategory}</span>
          <span aria-hidden="true">·</span>
          <span>{story.readTime}</span>
        </div>

        <h4
          onClick={handleCardClick}
          className="font-serif text-lg font-medium text-[#23201E] group-hover:text-[#8C3B45] transition-colors cursor-pointer leading-snug"
        >
          {displayTitle}
        </h4>

        <div className="flex items-center justify-between mt-1 text-xs">
          <button
            onClick={() => onAuthorClick?.(story.authorId)}
            className="text-xs uppercase tracking-[0.15em] text-[#8C7E78] hover:text-[#23201E] transition-colors"
          >
            {story.author}
          </button>
          <span className="font-mono text-[11px] text-[#B38E5A]">★ {story.rating.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
