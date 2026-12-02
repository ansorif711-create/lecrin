import React from 'react';
import { ViewMode } from '../types';

interface FooterProps {
  onNavigate: (view: ViewMode) => void;
  onOpenAbout?: () => void;
  language?: 'en' | 'id';
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, language = 'en' }) => {
  const isIndo = language === 'id';

  return (
    <footer className="border-t border-[#E8DFD0] bg-[#F5F0EA] text-[#23201E] pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#E8DFD0]">
          {/* Brand Column (6 cols) */}
          <div className="md:col-span-6 space-y-4">
            <span className="font-serif text-3xl font-light tracking-[0.2em] uppercase text-[#23201E] block">
              L’ÉCRIN
            </span>
            <p className="font-serif italic text-lg text-[#584D47] max-w-sm">
              {isIndo ? 'Kisah yang layak dirasakan.' : 'Stories worth feeling.'}
            </p>
            <p className="text-xs text-[#73665F] font-light max-w-md leading-relaxed">
              {isIndo
                ? 'Penerbit digital independen yang didedikasikan untuk sastra remaja yang tulus, cinta pertama, kenangan masa sekolah, dan perasaan sunyi yang membentuk siapa diri kita kelak.'
                : 'A private digital publishing house dedicated to wholesome young-adult literature, first loves, school memories, and the quiet feelings that define who we become.'}
            </p>
          </div>

          {/* Navigation Links (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block font-medium">
              {isIndo ? 'Jelajahi' : 'Exploration'}
            </span>
            <ul className="space-y-2 text-xs uppercase tracking-[0.16em] text-[#584D47]">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#8C3B45] transition-colors cursor-pointer"
                >
                  {isIndo ? 'Beranda' : 'Home'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('discover')}
                  className="hover:text-[#8C3B45] transition-colors cursor-pointer"
                >
                  {isIndo ? 'Jelajahi Katalog' : 'Discover Catalog'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('genre')}
                  className="hover:text-[#8C3B45] transition-colors cursor-pointer"
                >
                  {isIndo ? 'Genre Tematik' : 'Thematic Genres'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('library')}
                  className="hover:text-[#8C3B45] transition-colors cursor-pointer"
                >
                  {isIndo ? 'Koleksi Saya' : 'My Library'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('community')}
                  className="hover:text-[#8C3B45] transition-colors cursor-pointer"
                >
                  {isIndo ? 'Komunitas Pembaca' : 'Reading Salons'}
                </button>
              </li>
            </ul>
          </div>

          {/* Colophon & Legal (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block font-medium">
              {isIndo ? 'Kolofon' : 'Colophon'}
            </span>
            <p className="text-xs text-[#73665F] leading-relaxed font-light">
              {isIndo
                ? 'Ditatapara dalam Cormorant Garamond & Newsreader. Dirangkai dengan penuh cinta untuk web.'
                : 'Typeset in Cormorant Garamond & Newsreader. Bound with care for the web.'}
            </p>
            <div className="pt-2 text-[11px] text-[#8C7E78] space-y-1">
              <div>Paris · Lyon · Edinburgh · Tokyo</div>
              <div>{isIndo ? 'Penerbit Digital Mandiri' : 'Independent Digital Press'}</div>
            </div>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8C7E78] gap-4">
          <div className="font-mono text-[11px]">
            © 2026 L’ÉCRIN EDITIONS · {isIndo ? 'Hak cipta dilindungi undang-undang.' : 'All rights reserved.'}
          </div>

          <div className="flex items-center gap-6 uppercase tracking-wider text-[10px]">
            <span className="hover:text-[#23201E] cursor-pointer">
              {isIndo ? 'Kebijakan Privasi' : 'Privacy Charter'}
            </span>
            <span className="hover:text-[#23201E] cursor-pointer">
              {isIndo ? 'Ketentuan Membaca' : 'Terms of Reading'}
            </span>
            <span className="hover:text-[#23201E] cursor-pointer">
              {isIndo ? 'Kolofon' : 'Colophon'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
