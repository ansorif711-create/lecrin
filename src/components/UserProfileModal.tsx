import React from 'react';
import { Story, Bookmark, Highlight, ReadingProgress, UserAccount } from '../types';
import { X, ShieldCheck, User as UserIcon, Users, Crown } from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedStories: Story[];
  bookmarks: Bookmark[];
  highlights: Highlight[];
  readingProgress: Record<string, ReadingProgress>;
  onRead: (story: Story) => void;
  language?: 'en' | 'id';
  currentUser?: UserAccount;
  onOpenAuthModal?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  savedStories,
  bookmarks,
  readingProgress,
  onRead,
  language = 'en',
  currentUser,
  onOpenAuthModal,
}) => {
  if (!isOpen) return null;
  const isIndo = language === 'id';

  const finishedCount = Object.values(readingProgress).filter((p) => p.percentage >= 100).length;
  const estimatedPages = Math.round(
    Object.values(readingProgress).reduce((acc, curr) => acc + (curr.percentage * 28) / 100, 48)
  );

  const userName = currentUser?.name || 'Madeleine V.';
  const userRole = currentUser?.role || 'reader';
  const userBio = currentUser?.bio || (isIndo
    ? 'Pencinta setia kisah masa SMA yang manis-getir, sore hari yang basah oleh hujan, dan surat-surat yang tak pernah dikirimkan.'
    : 'Devoted reader of bittersweet high-school chronicles, rainy afternoons, and unmailed letters.');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-2xl shadow-2xl p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-1 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 pb-8 border-b border-[#E8DFD0] mb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="relative p-[2px] rounded-full bg-gradient-to-tr from-[#99732B] via-[#F3DE97] to-[#C5A059] shadow-md">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                alt={userName}
                className="w-20 h-20 rounded-full object-cover bg-[#FAF7F2]"
              />
            </div>
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1.5">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block font-mono">
                  {isIndo ? 'Profil Anggota L’ÉCRIN' : 'L’ÉCRIN Member Profile'}
                </span>
                {userRole === 'admin' ? (
                  <span className="px-2 py-0.5 bg-[#8C3B45]/15 border border-[#8C3B45]/40 text-[#8C3B45] text-[9.5px] rounded-xs font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                    <ShieldCheck className="w-2.5 h-2.5" />
                    Admin
                  </span>
                ) : userRole === 'writer' ? (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-[#F7EFE1] to-[#EFE5D2] border border-[#D5C19B] text-[#7A5B20] text-[9.5px] rounded-xs font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                    <Crown className="w-2.5 h-2.5 text-[#B38728]" />
                    {isIndo ? 'Penulis' : 'Writer'}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-[#F7EFE1] to-[#EFE5D2] border border-[#D5C19B] text-[#7A5B20] text-[9.5px] rounded-xs font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                    <Crown className="w-2.5 h-2.5 text-[#B38728]" />
                    {isIndo ? 'Pembaca Utama' : 'Prime Reader'}
                  </span>
                )}
              </div>
              <h3 className="font-serif text-3xl font-medium text-[#23201E] tracking-tight">{userName}</h3>
              <p className="text-xs text-[#73665F] font-mono mt-0.5">{currentUser?.email || 'pembaca@lecrin.id'}</p>
              <p className="text-xs text-[#73665F] font-serif italic mt-2.5 max-w-sm leading-relaxed">
                "{userBio}"
              </p>
            </div>
          </div>

          {onOpenAuthModal && userRole === 'admin' && (
            <button
              onClick={() => {
                onClose();
                onOpenAuthModal();
              }}
              className="px-3 py-1.5 bg-[#F2ECE1] hover:bg-[#E8DFD0] border border-[#D5C9B8] text-xs text-[#23201E] rounded-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Users className="w-3.5 h-3.5 text-[#8C3B45]" />
              <span>{isIndo ? 'Ganti Peran / Akun' : 'Switch Role'}</span>
            </button>
          )}
        </div>

        {/* Reading Stats */}
        <div className="grid grid-cols-3 gap-4 pb-8 border-b border-[#E8DFD0] mb-8 text-center">
          <div className="p-4 bg-[#F5F0EA] border border-[#E8DFD0]">
            <span className="font-serif text-3xl text-[#23201E] block font-light">
              {Math.max(finishedCount, currentUser?.booksReadCount || 4)}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
              {isIndo ? 'Buku Tamat' : 'Stories Finished'}
            </span>
          </div>

          <div className="p-4 bg-[#F5F0EA] border border-[#E8DFD0]">
            <span className="font-serif text-3xl text-[#23201E] block font-light">
              {(estimatedPages + 1240).toLocaleString()}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
              {isIndo ? 'Halaman Dibaca' : 'Pages Read'}
            </span>
          </div>

          <div className="p-4 bg-[#F5F0EA] border border-[#E8DFD0]">
            <span className="font-serif text-3xl text-[#23201E] block font-light">
              {bookmarks.length + 6}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
              {isIndo ? 'Penanda Buku' : 'Bookmarks'}
            </span>
          </div>
        </div>

        {/* Favorite & Saved Shelf */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-serif text-xl font-light text-[#23201E]">
              {isIndo
                ? `Koleksi Favorit Saat Ini (${savedStories.length})`
                : `Current Favorites (${savedStories.length})`}
            </h4>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7E78]">
              {isIndo ? 'Di Rak Pribadi' : 'On Personal Stand'}
            </span>
          </div>

          {savedStories.length === 0 ? (
            <p className="text-xs text-[#8C7E78] font-serif italic py-4">
              {isIndo
                ? 'Anda belum menyimpan cerita apa pun ke rak pribadi Anda.'
                : "You haven't saved any stories to your personal stand yet."}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {savedStories.slice(0, 3).map((story) => {
                const sTitle = isIndo ? (story.titleId || story.title) : story.title;
                return (
                  <div
                    key={story.id}
                    onClick={() => {
                      onRead(story);
                      onClose();
                    }}
                    className="cursor-pointer group"
                  >
                    <div className="aspect-3/4 bg-[#2A2220] rounded-xs overflow-hidden mb-2 shadow-xs">
                      <img
                        src={story.coverImage}
                        alt={sTitle}
                        className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                      />
                    </div>
                    <h5 className="font-serif text-sm font-normal text-[#23201E] group-hover:text-[#8C3B45] line-clamp-1">
                      {sTitle}
                    </h5>
                    <span className="text-[10px] text-[#8C7E78] uppercase tracking-wider">
                      {story.author}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
