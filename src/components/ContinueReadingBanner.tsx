import React from 'react';
import { Story, ReadingProgress } from '../types';
import { BookOpen, ArrowRight, Clock } from 'lucide-react';

interface ContinueReadingBannerProps {
  story: Story;
  progress: ReadingProgress;
  onContinue: (story: Story, chapterNum: number) => void;
  language: 'en' | 'id';
}

export const ContinueReadingBanner: React.FC<ContinueReadingBannerProps> = ({
  story,
  progress,
  onContinue,
  language,
}) => {
  const isIndo = language === 'id';
  const displayTitle = isIndo && story.titleId ? story.titleId : story.title;
  const currentChapter = story.chapters[progress.currentChapter - 1] || story.chapters[0];
  const displayChapterTitle = isIndo && currentChapter?.titleId ? currentChapter.titleId : currentChapter?.title || `Chapter ${progress.currentChapter}`;

  return (
    <section className="max-w-7xl mx-auto px-6 py-6">
      <div className="bg-[#F5F0EA] border border-[#E8DFD0] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs hover:border-[#D5C9B8] transition-colors rounded-xs">
        <div className="flex items-center gap-5">
          <div className="w-16 sm:w-20 aspect-[3/4] relative overflow-hidden bg-[#241E1C] rounded-xs shadow-md shrink-0">
            <img
              src={story.coverImage}
              alt={displayTitle}
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#8C3B45] font-semibold mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8C3B45]" />
              <span>{isIndo ? 'LANJUTKAN MEMBACA' : 'CONTINUE READING'}</span>
            </div>

            <h3 className="font-serif text-xl sm:text-2xl font-light text-[#23201E] leading-snug line-clamp-1">
              {displayTitle}
            </h3>

            <p className="text-xs text-[#73665F] mt-0.5 font-sans">
              {isIndo ? 'Bab' : 'Chapter'} {progress.currentChapter} — <span className="italic font-serif">{displayChapterTitle}</span>
            </p>

            {/* Reading progress bar */}
            <div className="flex items-center gap-3 mt-3">
              <div className="w-36 sm:w-48 h-1.5 bg-[#E8DFD0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8C3B45] rounded-full transition-all duration-500"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-[#8C7E78]">
                {progress.percentage}% {isIndo ? 'selesai' : 'complete'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => onContinue(story, progress.currentChapter)}
          className="self-start md:self-center px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-2.5 transition-all shadow-xs cursor-pointer shrink-0"
        >
          <span>{isIndo ? 'Lanjutkan Membaca' : 'Continue Reading'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
