import React, { useState } from 'react';
import { MOODS } from '../data/stories';
import { Story } from '../types';
import { StoryCard } from './StoryCard';
import { Sparkles, Compass } from 'lucide-react';

interface MoodSelectorProps {
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  savedStoryIds: Set<string>;
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({
  stories,
  onRead,
  onOpenBookDetail,
  onToggleSave,
  savedStoryIds,
  onAuthorClick,
  language = 'id',
}) => {
  const [activeMood, setActiveMood] = useState('Romantic');

  // Filter stories that have this mood
  const filteredStories = stories.filter((s) =>
    s.moods.some((m) => m.toLowerCase() === activeMood.toLowerCase())
  );

  const currentMoodObj = MOODS.find(
    (m) => m.label.toLowerCase() === activeMood.toLowerCase()
  ) || MOODS[0];

  const currentTagline =
    language === 'id' && currentMoodObj.taglineId
      ? currentMoodObj.taglineId
      : currentMoodObj.tagline;

  return (
    <section className="py-20 bg-[#F4EFE6] border-y border-[#E8DFD0]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] tracking-[0.28em] uppercase text-[#8C7E78] block mb-2 font-sans">
            {language === 'id' ? 'Panduan Kuratorial' : 'Curatorial Guidance'}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#23201E] tracking-tight">
            {language === 'id'
              ? 'Perasaan apa yang ingin kau rasakan hari ini?'
              : 'What are you in the mood to feel?'}
          </h2>
          <p className="text-xs text-[#73665F] font-light mt-2 max-w-md mx-auto font-sans">
            {language === 'id'
              ? 'Pilih suasana hati di bawah untuk membaca karya yang dipilih khusus oleh redaksi kami.'
              : 'Select a sentiment below to receive hand-curated selections from our editorial board.'}
          </p>
        </div>

        {/* Mood Interactive Selector Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 max-w-3xl mx-auto font-sans">
          {MOODS.map((mood) => {
            const isActive = activeMood.toLowerCase() === mood.label.toLowerCase();
            const labelText = language === 'id' && mood.labelId ? mood.labelId : mood.label;
            return (
              <button
                key={mood.id}
                onClick={() => setActiveMood(mood.label)}
                className={`px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition-all font-medium border cursor-pointer ${
                  isActive
                    ? 'bg-[#23201E] text-[#FAF7F2] border-[#23201E] shadow-sm'
                    : 'bg-[#FAF7F2]/80 hover:bg-[#FAF7F2] text-[#584D47] border-[#DCD3C5]'
                }`}
              >
                {labelText}
              </button>
            );
          })}
        </div>

        {/* Curator Note on Current Mood */}
        <div className="mb-10 text-center max-w-xl mx-auto">
          <p className="font-serif italic text-base sm:text-lg text-[#584D47]">
            «{currentTagline}»
          </p>
        </div>

        {/* Curated Recommendations for Selected Mood */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredStories.slice(0, 4).map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              onRead={onRead}
              onOpenBookDetail={onOpenBookDetail}
              onToggleSave={onToggleSave}
              isSaved={savedStoryIds.has(story.id)}
              onAuthorClick={onAuthorClick}
              language={language}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
