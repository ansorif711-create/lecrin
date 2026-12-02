import React from 'react';
import { Story } from '../types';
import { BookOpen, X } from 'lucide-react';

interface StoryPreviewModalProps {
  story: Story | null;
  onClose: () => void;
  language: 'en' | 'id';
  modeLabel?: string;
}

export const StoryPreviewModal: React.FC<StoryPreviewModalProps> = ({
  story,
  onClose,
  language,
  modeLabel,
}) => {
  if (!story) return null;
  const isIndo = language === 'id';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] border border-[#D5C9B8] shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col rounded-xs overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#23201E] text-[#FAF7F2] flex items-center justify-between border-b border-[#3E3430]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#C5A880]" />
            <span className="font-serif text-sm font-medium tracking-wide">
              {modeLabel || (isIndo ? 'Pratinjau Cerita (Mode Admin)' : 'Story Preview (Admin Console)')}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 cursor-pointer"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row gap-5">
            <img
              src={story.coverImage}
              alt={story.title}
              className="w-28 h-40 object-cover border border-[#D5C9B8] shadow-sm shrink-0"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-widest bg-[#8C3B45]/15 text-[#8C3B45] px-2 py-0.5 font-bold">
                  {story.primaryCategory}
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider text-[#73665F]">
                  {story.status?.toUpperCase() || 'PUBLISHED'}
                </span>
              </div>
              <h2 className="font-serif text-2xl text-[#23201E] font-medium leading-tight">
                {story.titleId || story.title}
              </h2>
              <p className="text-xs text-[#73665F]">
                {isIndo ? 'Karya oleh' : 'By'} <span className="font-medium text-[#23201E]">{story.author}</span>
              </p>
              <p className="text-xs text-[#524843] leading-relaxed pt-1">
                {story.descriptionId || story.description}
              </p>
              {story.reviewNote && (
                <div className="mt-2 p-2.5 bg-[#8C3B45]/10 border border-[#8C3B45]/30 text-xs text-[#8C3B45]">
                  <span className="font-semibold">{isIndo ? 'Catatan Tinjauan Admin:' : 'Admin Review Note:'}</span>{' '}
                  {story.reviewNote}
                </div>
              )}
            </div>
          </div>

          {/* Chapters list preview */}
          <div className="border-t border-[#E8DFD0] pt-4">
            <h4 className="font-serif text-base font-medium text-[#23201E] mb-3 flex items-center justify-between">
              <span>{isIndo ? 'Daftar Bab & Cuplikan Konten' : 'Chapters & Content Snippet'}</span>
              <span className="text-xs text-[#73665F] font-sans">
                {story.chapters.length} {isIndo ? 'Bab' : 'Chapters'}
              </span>
            </h4>
            <div className="space-y-3">
              {story.chapters.map((ch, idx) => (
                <div key={idx} className="p-3 bg-white border border-[#E8DFD0] rounded-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-serif font-semibold text-[#8C3B45]">
                      Bab {ch.number}: {ch.titleId || ch.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#8C7E78]">{ch.readTime || '8 min'}</span>
                  </div>
                  <p className="text-xs text-[#73665F] font-serif leading-relaxed line-clamp-3 italic">
                    «{ch.paragraphs?.[0] || 'Tidak ada teks paragraf.'}»
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-[#F2ECE1] border-t border-[#E8DFD0] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#23201E] hover:bg-[#38312D] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
          >
            {isIndo ? 'Tutup Pratinjau' : 'Close Preview'}
          </button>
        </div>
      </div>
    </div>
  );
};
