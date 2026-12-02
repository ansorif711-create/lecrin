import React from 'react';
import { Story } from '../types';
import { InteractiveBook } from './InteractiveBook';
import { ArrowRight, BookOpen } from 'lucide-react';

interface HeroSectionProps {
  featuredStory: Story;
  onOpenStory: () => void;
  onExplore: () => void;
  isOpeningStory: boolean;
  language?: 'en' | 'id';
  onSelectStory?: (storyId: string) => void;
  allStories?: Story[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredStory,
  onOpenStory,
  onExplore,
  isOpeningStory,
  language = 'id',
  onSelectStory,
  allStories,
}) => {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center pt-8 pb-16 overflow-hidden paper-texture">
      {/* Very faint background ambient lighting */}
      <div
        className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full pointer-events-none opacity-40 filter blur-[90px]"
        style={{
          background: 'radial-gradient(circle, #F0E6D8 0%, rgba(250,247,242,0) 70%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Typography & Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-center text-left z-10 pt-4 lg:pt-0">
            {/* Editorial Kicker */}
            <div className="flex items-center gap-2 mb-6 text-xs uppercase tracking-[0.25em] text-[#8C7E78]">
              <span className="w-6 h-[1px] bg-[#B38E5A]" />
              <span>
                {language === 'id' ? 'Penerbit Digital Independen' : 'Independent Digital Press'}
              </span>
            </div>

            {/* Primary Headline */}
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-light text-[#23201E] tracking-tight leading-[1.08] mb-6">
              {language === 'id' ? 'Kisah yang layak dirasakan.' : 'Stories worth feeling.'}
            </h1>

            {/* Supporting Prose */}
            <p className="text-[#685D57] text-base lg:text-lg leading-relaxed font-light mb-10 max-w-md">
              {language === 'id'
                ? 'Sebuah tempat yang tenang untuk kisah, rasa, dan setiap momen di antaranya. Fiksi remaja orisinal yang dibalut keanggunan pustaka digital abadi.'
                : 'A quiet place for stories, feelings, and the moments between them. Original young-adult fiction bound in timeless digital editions.'}
            </p>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={onOpenStory}
                disabled={isOpeningStory}
                className="group inline-flex items-center justify-center gap-3 px-7 py-3.5 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.22em] font-medium transition-all shadow-sm hover:shadow active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              >
                <span>
                  {isOpeningStory
                    ? language === 'id'
                      ? 'Membuka Novel...'
                      : 'Opening Novel...'
                    : language === 'id'
                    ? 'Mulai Membaca'
                    : 'Start Reading'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onExplore}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#DCD3C5] hover:border-[#8C7E78] text-[#362B28] text-xs uppercase tracking-[0.2em] font-medium transition-colors bg-transparent cursor-pointer"
              >
                <span>{language === 'id' ? 'Jelajahi Cerita' : 'Explore Stories'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Dominant 3D Hardcover Book (7 cols) */}
          <div className="lg:col-span-7 flex items-center justify-center relative min-h-[480px] lg:min-h-[560px]">
            <InteractiveBook
              story={featuredStory}
              onOpenStory={onOpenStory}
              isOpening={isOpeningStory}
              size="hero"
              language={language}
              onSelectStory={onSelectStory}
              allStories={allStories}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
