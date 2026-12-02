import React from 'react';
import { Story } from '../types';
import { Clock } from 'lucide-react';

interface RecentlyViewedSectionProps {
  stories: Story[];
  onOpenStory: (story: Story) => void;
  language: 'en' | 'id';
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
  stories,
  onOpenStory,
  language,
}) => {
  if (stories.length === 0) return null;
  const isIndo = language === 'id';

  return (
    <section className="py-10 border-t border-[#E8DFD0] max-w-7xl mx-auto px-6">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-3.5 h-3.5 text-[#8C7E78]" />
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C7E78] font-medium font-sans">
          {isIndo ? 'TERAKHIR DILIHAT' : 'RECENTLY VIEWED'}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        {stories.map((story) => {
          const displayTitle = isIndo && story.titleId ? story.titleId : story.title;
          return (
            <div
              key={story.id}
              onClick={() => onOpenStory(story)}
              className="group cursor-pointer flex flex-col"
            >
              <div className="aspect-[3/4] relative overflow-hidden bg-[#241E1C] rounded-xs mb-2 border border-[#E8DFD0] group-hover:border-[#8C7E78] transition-colors">
                <img
                  src={story.coverImage}
                  alt={displayTitle}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                />
              </div>
              <h4 className="font-serif text-sm text-[#23201E] group-hover:text-[#8C3B45] transition-colors line-clamp-1 leading-snug">
                {displayTitle}
              </h4>
              <p className="text-[10px] text-[#8C7E78] font-sans truncate">
                {story.author}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
