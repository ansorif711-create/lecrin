import React, { useRef } from 'react';
import { Story } from '../types';
import { StoryCard } from './StoryCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface StoryShelfProps {
  title: string;
  subtitle?: string;
  kicker?: string;
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  savedStoryIds: Set<string>;
  onAuthorClick?: (authorId: string) => void;
  onViewAll?: () => void;
  language?: 'en' | 'id';
}

export const StoryShelf: React.FC<StoryShelfProps> = ({
  title,
  subtitle,
  kicker,
  stories,
  onRead,
  onOpenBookDetail,
  onToggleSave,
  savedStoryIds,
  onAuthorClick,
  onViewAll,
  language = 'en',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-16 border-b border-[#E8DFD0]/80">
      <div className="max-w-7xl mx-auto px-6">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-[#E8DFD0]">
          <div>
            {kicker && (
              <span className="text-[10px] tracking-[0.26em] uppercase text-[#8C7E78] block mb-1">
                {kicker}
              </span>
            )}
            <h3 className="font-serif text-3xl font-light text-[#23201E] tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#73665F] font-light mt-1 max-w-lg">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            {onViewAll && (
              <button
                onClick={onViewAll}
                className="text-xs uppercase tracking-[0.18em] text-[#8C7E78] hover:text-[#23201E] mr-2"
              >
                {language === 'id' ? 'Lihat Semua Koleksi →' : 'View Collection →'}
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                className="w-8 h-8 rounded-full border border-[#D5C9B8] flex items-center justify-center text-[#73665F] hover:text-[#23201E] hover:border-[#23201E] transition-colors"
                aria-label="Previous books"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="w-8 h-8 rounded-full border border-[#D5C9B8] flex items-center justify-center text-[#73665F] hover:text-[#23201E] hover:border-[#23201E] transition-colors"
                aria-label="Next books"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Book Shelf */}
        <div
          ref={scrollRef}
          className="flex gap-7 overflow-x-auto pb-6 scrollbar-thin scroll-smooth"
        >
          {stories.map((story) => (
            <div key={story.id} className="w-[240px] flex-shrink-0">
              <StoryCard
                story={story}
                onRead={onRead}
                onOpenBookDetail={onOpenBookDetail}
                onToggleSave={onToggleSave}
                isSaved={savedStoryIds.has(story.id)}
                onAuthorClick={onAuthorClick}
                language={language}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
