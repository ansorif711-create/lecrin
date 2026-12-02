import React from 'react';
import { X, BookOpen, Bookmark, ShieldCheck, Heart } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onRegister: () => void;
  featureTitle?: string;
  language: 'en' | 'id';
}

export const AuthPromptModal: React.FC<AuthPromptModalProps> = ({
  isOpen,
  onClose,
  onSignIn,
  onRegister,
  featureTitle,
  language,
}) => {
  if (!isOpen) return null;
  const isIndo = language === 'id';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-md shadow-2xl p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#8C3B45]/10 flex items-center justify-center text-[#8C3B45]">
            <BookOpen className="w-6 h-6" />
          </div>

          <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-2 font-mono">
            {isIndo ? 'SUAKA PEMBACA L’ÉCRIN' : 'L’ÉCRIN LITERARY CIRCLE'}
          </span>

          <h3 className="font-serif text-2xl font-light text-[#23201E] mb-3">
            {featureTitle || (isIndo ? 'Masuk untuk Melanjutkan' : 'Sign In to Continue')}
          </h3>

          <p className="text-xs text-[#73665F] leading-relaxed max-w-xs mx-auto font-serif italic">
            {isIndo
              ? '«Simpan kisah favoritmu, beri penanda pada bab yang menyentuh hati, dan pantau kemajuan membacamu dengan akun pembaca.»'
              : '«Save your cherished stories, bookmark moving chapters, and track your progress with a reader account.»'}
          </p>
        </div>

        {/* Benefits List */}
        <div className="bg-[#F5F0EA] border border-[#E8DFD0] p-4 rounded-xs mb-6 text-xs text-[#594E48] space-y-2">
          <div className="flex items-center gap-2">
            <Heart className="w-3.5 h-3.5 text-[#8C3B45] shrink-0" />
            <span>{isIndo ? 'Simpan koleksi buku ke rak pribadi' : 'Save stories to your personal stand'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-3.5 h-3.5 text-[#8C3B45] shrink-0" />
            <span>{isIndo ? 'Tandai bab & simpan kutipan favorit' : 'Bookmark chapters & highlight passages'}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B45] shrink-0" />
            <span>{isIndo ? 'Lanjutkan membaca di mana saja tanpa hilang' : 'Resume reading anytime seamlessly'}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => {
              onClose();
              onSignIn();
            }}
            className="w-full py-3 bg-[#23201E] hover:bg-[#383330] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer shadow-xs"
          >
            SIGN IN
          </button>

          <button
            onClick={() => {
              onClose();
              onRegister();
            }}
            className="w-full py-3 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer shadow-xs"
          >
            CREATE ACCOUNT
          </button>

          <button
            onClick={onClose}
            className="w-full py-2 text-center text-xs text-[#8C7E78] hover:text-[#23201E] transition-colors cursor-pointer"
          >
            {isIndo ? 'Lanjutkan sebagai Tamu' : 'Continue browsing as guest'}
          </button>
        </div>
      </div>
    </div>
  );
};
