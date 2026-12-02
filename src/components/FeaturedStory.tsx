import React from 'react';
import { Story, ReadingProgress } from '../types';
import { Bookmark, BookOpen, Clock, Star, Heart, ArrowUpRight } from 'lucide-react';

interface FeaturedStoryProps {
  story: Story;
  onRead: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  isSaved: boolean;
  progress?: ReadingProgress;
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
}

export const FeaturedStory: React.FC<FeaturedStoryProps> = ({
  story,
  onRead,
  onToggleSave,
  isSaved,
  progress,
  onAuthorClick,
  language = 'id',
}) => {
  const displayTitle = language === 'id' && story.titleId ? story.titleId : story.title;
  const displayDescription =
    language === 'id' && story.descriptionId ? story.descriptionId : story.description;
  const displayQuote =
    language === 'id' && story.featuredQuoteId ? story.featuredQuoteId : story.featuredQuote;

  return (
    <section className="py-24 border-t border-[#E8DFD0] bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Curatorial Header */}
        <div className="flex items-center justify-between border-b border-[#E8DFD0] pb-4 mb-16">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#8C7E78]">
            <span className="font-mono text-[11px] text-[#B38E5A]">01</span>
            <span>{language === 'id' ? 'Sorotan Kurasi' : 'Editorial Feature'}</span>
          </div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#A6998E]">
            {language === 'id' ? 'Tersedia Bahasa Indonesia' : 'Autumn Selection'}
          </span>
        </div>

        {/* Asymmetrical Literary Magazine Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Large Editorial Cover Visual (5 cols) */}
          <div className="lg:col-span-5 relative group">
            <div className="relative aspect-[3/4] max-w-[380px] mx-auto overflow-hidden shadow-2xl rounded-[2px] border border-[#3E322C]/20 bg-[#2A2220]">
              <img
                src={story.coverImage}
                alt={story.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

              {/* Cover spine shadow simulation */}
              <div className="absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r from-black/40 to-transparent pointer-events-none" />

              {/* Cover text overlay */}
              <div className="absolute inset-0 p-8 flex flex-col justify-between text-[#FAF7F2]">
                <div className="text-[10px] tracking-[0.28em] uppercase text-[#D8B4AF]">
                  L’ÉCRIN ORIGINAL
                </div>

                <div>
                  <div className="w-6 h-[1px] bg-[#B38E5A] mb-3" />
                  <h3 className="font-serif text-2xl font-light tracking-wide text-white">
                    {displayTitle}
                  </h3>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/80 mt-1 font-sans font-light">
                    {story.author}
                  </p>
                </div>
              </div>
            </div>

            {/* Faint luxury drop shadow */}
            <div className="absolute -bottom-6 left-12 right-12 h-8 bg-black/15 blur-xl -z-10 rounded-full" />
          </div>

          {/* Right: Literary Profile & Essay Commentary (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Metadata (Clean unboxed text with typographic separators) */}
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C7E78] mb-4">
              <span>{story.genre}</span>
              <span aria-hidden="true">·</span>
              <span>{story.readTime}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#B38E5A]">★ {story.rating.toFixed(2)}</span>
            </div>

            {/* Story Title */}
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#23201E] tracking-tight leading-tight mb-4">
              {displayTitle}
            </h2>

            {/* Author Credit */}
            <div className="mb-6">
              <span className="text-xs uppercase tracking-[0.18em] text-[#8C7E78]">
                {language === 'id' ? 'Karya novel oleh ' : 'A novel by '}
              </span>
              <button
                onClick={() => onAuthorClick && onAuthorClick(story.authorId)}
                className="text-xs uppercase tracking-[0.18em] font-medium text-[#23201E] hover:text-[#8C3B45] underline underline-offset-4 transition-colors"
              >
                {story.author}
              </button>
            </div>

            {/* Description */}
            <p className="text-[#584D47] text-base lg:text-lg leading-relaxed mb-8 max-w-xl font-light">
              {displayDescription}
            </p>

            {/* Pull Quote */}
            <div className="border-l-2 border-[#8C3B45] pl-6 py-2 mb-8 bg-[#F4EFE6]/60">
              <p className="font-serif italic text-lg text-[#362B28] leading-relaxed">
                «{displayQuote}»
              </p>
              <span className="text-xs tracking-widest uppercase text-[#8C7E78] mt-2 block font-sans">
                {language === 'id' ? '— Dari Bab I' : '— From Chapter I'}
              </span>
            </div>

            {/* Reading Progress Bar (if exists) */}
            {progress && (
              <div className="mb-8 p-4 bg-[#F2ECE1] border border-[#E5DCcc] max-w-md">
                <div className="flex justify-between items-center text-xs text-[#73665F] uppercase tracking-wider mb-2">
                  <span>
                    {language === 'id'
                      ? `Sedang di Bab ${progress.currentChapter}`
                      : `Currently on Chapter ${progress.currentChapter}`}
                  </span>
                  <span className="font-mono">{progress.percentage}%</span>
                </div>
                <div className="w-full bg-[#DFD7CC] h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-[#8C3B45] h-full transition-all duration-500"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center gap-4 pt-2">
              <button
                onClick={() => onRead(story)}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium transition-colors shadow-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {progress
                    ? language === 'id'
                      ? 'Lanjut Membaca'
                      : 'Continue Reading'
                    : language === 'id'
                    ? 'Baca Novel'
                    : 'Read Story'}
                </span>
              </button>

              <button
                onClick={() => onToggleSave(story)}
                className={`inline-flex items-center gap-2 px-5 py-3.5 border text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                  isSaved
                    ? 'border-[#8C3B45] bg-[#8C3B45]/10 text-[#8C3B45]'
                    : 'border-[#DCD3C5] hover:border-[#8C7E78] text-[#362B28] bg-transparent'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>
                  {isSaved
                    ? language === 'id'
                      ? 'Tersimpan'
                      : 'Saved in Library'
                    : language === 'id'
                    ? 'Simpan Cerita'
                    : 'Save Story'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
