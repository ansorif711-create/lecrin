import React from 'react';
import { ArrowLeft, BookX } from 'lucide-react';

interface NotFoundPageProps {
  onReturnHome: () => void;
  language: 'en' | 'id';
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onReturnHome, language }) => {
  const isIndo = language === 'id';

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-20 text-center paper-texture">
      <div className="max-w-md mx-auto">
        <span className="text-[10px] uppercase tracking-[0.3em] text-[#8C7E78] block mb-4 font-mono">
          PAGE · 404
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#23201E] font-light leading-snug mb-4">
          {isIndo
            ? 'Halaman ini tampaknya tertinggal di antara bab-bab yang hilang.'
            : 'This page seems to have been left between chapters.'}
        </h1>

        <p className="text-xs text-[#73665F] font-serif italic mb-8 max-w-sm mx-auto leading-relaxed">
          {isIndo
            ? '«Kalimat yang Anda cari telah selesai atau belum sempat dituliskan ke dalam lembaran perpustakaan L’Écrin.»'
            : '«The passage you seek has either drawn to a quiet close or was never written into our volumes.»'}
        </p>

        <button
          onClick={onReturnHome}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isIndo ? 'KEMBALI KE BERANDA' : 'RETURN HOME'}</span>
        </button>
      </div>
    </div>
  );
};
