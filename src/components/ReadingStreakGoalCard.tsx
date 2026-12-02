import React, { useState } from 'react';
import { ReadingGoal, ReadingStreak } from '../types';
import { Flame, Target, ChevronDown, Check } from 'lucide-react';

interface ReadingStreakGoalCardProps {
  streak: ReadingStreak;
  goal: ReadingGoal;
  onUpdateGoalTarget: (target: number) => void;
  language: 'en' | 'id';
}

export const ReadingStreakGoalCard: React.FC<ReadingStreakGoalCardProps> = ({
  streak,
  goal,
  onUpdateGoalTarget,
  language,
}) => {
  const isIndo = language === 'id';
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [customGoal, setCustomGoal] = useState('');

  const GOAL_OPTIONS = [5, 10, 20, 30];
  const percentComplete = Math.min(100, Math.round((goal.completed / Math.max(1, goal.target)) * 100));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
      {/* 1. Subtle Elegant Reading Streak */}
      <div className="p-6 bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C7E78] block mb-1">
            {isIndo ? 'KONSISTENSI MEMBACA' : 'READING CADENCE'}
          </span>
          <h4 className="font-serif text-2xl sm:text-3xl text-[#23201E] font-light">
            {streak.currentStreak} {isIndo ? 'HARI BERTURUT-TURUT' : 'DAY READING STREAK'}
          </h4>
          <p className="text-xs text-[#73665F] font-serif italic mt-0.5">
            {isIndo
              ? 'Waktu tenang yang Anda luangkan setiap hari untuk cerita bermakna.'
              : 'Quiet moments devoted each day to stories worth feeling.'}
          </p>
        </div>

        <div className="w-12 h-12 rounded-full border border-[#B38E5A]/40 flex items-center justify-center shrink-0 bg-[#B38E5A]/10 text-[#B38E5A]">
          <Flame className="w-6 h-6 fill-[#B38E5A]/20" />
        </div>
      </div>

      {/* 2. Reading Goal with Target Selector */}
      <div className="p-6 bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C7E78] block mb-1">
              {isIndo ? 'TARGET MEMBACA' : 'READING GOAL'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-2xl sm:text-3xl font-light text-[#23201E]">
                {goal.completed} / {goal.target}
              </span>
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'cerita ditamatkan' : 'stories completed'}
              </span>
            </div>
            <p className="text-xs text-[#8C7E78] font-sans mt-0.5">
              {isIndo ? `Target Membaca Tahun ${goal.year}` : `Your ${goal.year} Reading Goal`}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsEditingGoal(!isEditingGoal)}
              className="text-xs uppercase tracking-wider text-[#8C3B45] hover:underline flex items-center gap-1 cursor-pointer font-medium"
            >
              <Target className="w-3.5 h-3.5" />
              <span>{isIndo ? 'Ubah' : 'Change'}</span>
            </button>

            {isEditingGoal && (
              <div className="absolute right-0 top-6 z-20 bg-white border border-[#D5C9B8] shadow-lg p-3 rounded-xs min-w-[160px] animate-in fade-in duration-150">
                <span className="text-[9px] uppercase tracking-wider text-[#8C7E78] block mb-2 font-medium">
                  {isIndo ? 'Pilih Target Tahunan:' : 'Select Annual Target:'}
                </span>
                <div className="space-y-1 mb-2">
                  {GOAL_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onUpdateGoalTarget(opt);
                        setIsEditingGoal(false);
                      }}
                      className={`w-full text-left px-2 py-1 text-xs rounded-xs flex items-center justify-between cursor-pointer ${
                        goal.target === opt
                          ? 'bg-[#8C3B45] text-white font-medium'
                          : 'hover:bg-[#F5F0EA] text-[#23201E]'
                      }`}
                    >
                      <span>{opt} {isIndo ? 'buku' : 'stories'}</span>
                      {goal.target === opt && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E8DFD0] flex gap-1">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="Custom"
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                    className="w-16 px-1.5 py-0.5 text-xs border border-[#D5C9B8]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const num = parseInt(customGoal, 10);
                      if (num && num > 0) {
                        onUpdateGoalTarget(num);
                        setIsEditingGoal(false);
                      }
                    }}
                    className="px-2 py-0.5 bg-[#23201E] text-white text-[10px] uppercase font-medium rounded-xs"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Minimal Progress Line */}
        <div className="mt-4 pt-3 border-t border-[#E8DFD0]">
          <div className="flex items-center justify-between text-[10px] text-[#8C7E78] font-mono mb-1.5">
            <span>{percentComplete}%</span>
            <span>{Math.max(0, goal.target - goal.completed)} {isIndo ? 'lagi untuk mencapai target' : 'remaining'}</span>
          </div>
          <div className="w-full h-1.5 bg-[#E8DFD0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#B38E5A] rounded-full transition-all duration-500"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
