import React from 'react';
import { ViewMode, UserAccount } from '../types';
import { Search, ShieldCheck, Languages, LogOut, User as UserIcon, LogIn, Bell, ChevronDown, Crown } from 'lucide-react';

interface NavbarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenSearch: () => void;
  savedCount: number;
  onOpenProfile: () => void;
  language: 'en' | 'id';
  onToggleLanguage: (lang: 'en' | 'id') => void;
  currentUser: UserAccount | null;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onRequestAuth?: () => void;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenSearch,
  savedCount,
  onOpenProfile,
  language,
  onToggleLanguage,
  currentUser,
  onOpenAuthModal,
  onSignOut,
  onRequestAuth,
  unreadNotificationsCount,
  onOpenNotifications,
}) => {
  const isIndo = language === 'id';
  const isAdmin = currentUser?.role === 'admin';
  const isAuthenticated = !!currentUser;

  const handleLibraryClick = () => {
    if (!isAuthenticated) {
      if (onRequestAuth) onRequestAuth();
      else onOpenAuthModal();
      return;
    }
    onNavigate('library');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8DFD0] transition-colors">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Wordmark */}
        <button
          onClick={() => onNavigate('home')}
          className="group text-left focus:outline-none cursor-pointer"
        >
          <span className="font-serif text-2xl lg:text-3xl font-medium tracking-[0.18em] uppercase text-[#23201E] group-hover:text-[#8C3B45] transition-colors">
            L’ÉCRIN
          </span>
        </button>

        {/* Central Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs uppercase tracking-[0.2em] font-medium text-[#73665F]">
          <button
            onClick={() => onNavigate('home')}
            className={`transition-colors hover:text-[#23201E] py-1 border-b-2 cursor-pointer ${
              currentView === 'home'
                ? 'border-[#8C3B45] text-[#23201E]'
                : 'border-transparent'
            }`}
          >
            {isIndo ? 'Beranda' : 'Home'}
          </button>
          <button
            onClick={() => onNavigate('discover')}
            className={`transition-colors hover:text-[#23201E] py-1 border-b-2 cursor-pointer ${
              currentView === 'discover'
                ? 'border-[#8C3B45] text-[#23201E]'
                : 'border-transparent'
            }`}
          >
            {isIndo ? 'Jelajahi' : 'Discover'}
          </button>
          <button
            onClick={() => onNavigate('genre')}
            className={`transition-colors hover:text-[#23201E] py-1 border-b-2 cursor-pointer ${
              currentView === 'genre'
                ? 'border-[#8C3B45] text-[#23201E]'
                : 'border-transparent'
            }`}
          >
            {isIndo ? 'Genre' : 'Genres'}
          </button>
          
          <button
            onClick={handleLibraryClick}
            className={`transition-colors hover:text-[#23201E] py-1 border-b-2 cursor-pointer ${
              currentView === 'library'
                ? 'border-[#8C3B45] text-[#23201E]'
                : 'border-transparent'
            }`}
          >
            {isIndo ? 'Koleksi' : 'Library'}
            {savedCount > 0 && (
              <span className="ml-1.5 text-[10px] text-[#8C3B45] font-mono">
                ({savedCount})
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('community')}
            className={`transition-colors hover:text-[#23201E] py-1 border-b-2 cursor-pointer ${
              currentView === 'community'
                ? 'border-[#8C3B45] text-[#23201E]'
                : 'border-transparent'
            }`}
          >
            {isIndo ? 'Komunitas' : 'Community'}
          </button>
        </nav>

        {/* Top-Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Language Toggle */}
          <div className="flex items-center border border-[#D5C9B8] px-2 py-1 rounded-xs text-[10px] font-sans">
            <Languages className="w-3 h-3 text-[#8C7E78] mr-1" />
            <button
              onClick={() => onToggleLanguage('id')}
              className={`px-1 py-0.5 uppercase tracking-wider transition-colors cursor-pointer ${
                language === 'id'
                  ? 'font-bold text-[#8C3B45] underline underline-offset-2'
                  : 'text-[#73665F] hover:text-[#23201E]'
              }`}
              title="Bahasa Indonesia"
            >
              ID
            </button>
            <span className="text-[#A6998E] mx-0.5">/</span>
            <button
              onClick={() => onToggleLanguage('en')}
              className={`px-1 py-0.5 uppercase tracking-wider transition-colors cursor-pointer ${
                language === 'en'
                  ? 'font-bold text-[#8C3B45] underline underline-offset-2'
                  : 'text-[#73665F] hover:text-[#23201E]'
              }`}
              title="English"
            >
              EN
            </button>
          </div>

          {/* Search Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#73665F] hover:text-[#23201E] px-2.5 py-1.5 border border-[#D5C9B8] hover:border-[#8C7E78] rounded-xs bg-white/70 transition-colors focus:outline-none cursor-pointer"
            title={isIndo ? 'Cari novel, penulis, genre' : 'Search catalog'}
            aria-label="Search"
          >
            <Search className="w-3.5 h-3.5 text-[#73665F]" />
            <span className="hidden sm:inline">
              {isIndo ? 'Cari' : 'Search'}
            </span>
          </button>

          {/* Top Right Auth: Belum Login vs Sudah Login */}
          {!isAuthenticated ? (
            /* TOMBOL MASUK KANAN ATAS */
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-[0.18em] font-medium text-[#23201E] hover:text-[#8C3B45] border border-[#D5C9B8] hover:border-[#8C3B45] transition-colors cursor-pointer rounded-xs bg-white/60"
              >
                <LogIn className="w-3.5 h-3.5 text-[#8C3B45]" />
                <span>{isIndo ? 'MASUK' : 'SIGN IN'}</span>
              </button>
            </div>
          ) : (
            /* SUDAH MASUK (ADMIN ATAU PEMBACA) */
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* 1. Reader / Admin Profile Card (ELEGAN, KLASIK & MEWAH) */}
              <button
                onClick={onOpenProfile}
                className="group relative flex items-center gap-2.5 sm:gap-3 pl-2 pr-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FFFDF9] via-[#FAF6F0] to-[#F5ECE0] border border-[#C5A059]/75 hover:border-[#99732B] shadow-[0_2px_12px_rgba(197,160,89,0.18)] hover:shadow-[0_4px_22px_rgba(197,160,89,0.32)] transition-all duration-300 focus:outline-none cursor-pointer"
                title={isIndo ? 'Buka Profil Akun Pengguna' : 'Open User Profile'}
              >
                {/* Luxury Gold Ambient Glow on Hover */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-500/5 via-yellow-500/10 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                {/* Royal Gold Ring Framed Avatar */}
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-tr from-[#99732B] via-[#F3DE97] to-[#C5A059] shadow-sm">
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                      alt={currentUser.name}
                      className="w-full h-full rounded-full object-cover bg-[#FAF7F2]"
                    />
                  </div>
                  {/* Status Jewel */}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#2E5A36] border-2 border-[#FFFDF9] rounded-full shadow-2xs" />
                </div>

                {/* Classical Editorial Typography & Luxury Badge */}
                <div className="flex flex-col text-left">
                  <span className="text-[13px] font-serif font-medium tracking-[0.02em] text-[#1E1B18] group-hover:text-[#8C3B45] transition-colors leading-tight max-w-[125px] sm:max-w-[165px] truncate">
                    {currentUser.name}
                  </span>
                  <span className="mt-0.5 flex items-center">
                    {isAdmin ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-xs bg-[#8C3B45]/10 border border-[#8C3B45]/30 text-[8.5px] font-mono uppercase tracking-[0.16em] font-bold text-[#8C3B45]">
                        <ShieldCheck className="w-2.5 h-2.5" /> Admin
                      </span>
                    ) : currentUser.role === 'writer' ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-xs bg-gradient-to-r from-[#F7EFE1] to-[#EFE5D2] border border-[#D5C19B] text-[8.5px] font-mono uppercase tracking-[0.16em] font-bold text-[#7A5B20]">
                        {isIndo ? 'Penulis' : 'Writer'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-xs bg-gradient-to-r from-[#F7EFE1] to-[#EFE5D2] border border-[#D5C19B] text-[8.5px] font-mono uppercase tracking-[0.16em] font-bold text-[#7A5B20]">
                        <Crown className="w-2.5 h-2.5 text-[#B38728]" />
                        {isIndo ? 'Pembaca' : 'Reader'}
                      </span>
                    )}
                  </span>
                </div>

                <ChevronDown className="w-3.5 h-3.5 text-[#C5A059] group-hover:text-[#8C3B45] transition-transform duration-200 group-hover:translate-y-0.5 shrink-0 ml-0.5" />
              </button>

              {/* 2. Notification Center Bell (DI KANANNYA PROFIL) */}
              {onOpenNotifications && (
                <button
                  type="button"
                  onClick={onOpenNotifications}
                  className="relative p-2.5 text-[#73665F] hover:text-[#8C3B45] bg-[#FAF7F2] hover:bg-white border border-[#D5C9B8] hover:border-[#C5A059] rounded-full shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                  title={isIndo ? 'Pemberitahuan' : 'Notifications'}
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotificationsCount !== undefined && unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#8C3B45] text-white text-[9px] font-mono rounded-full flex items-center justify-center font-bold shadow-xs">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>
              )}

              {/* 3. Sign Out Button (DI KANAN PALING UJUNG) */}
              <button
                onClick={onSignOut}
                className="p-2 text-[#8C7E78] hover:text-[#8C3B45] hover:bg-[#F2ECE1] border border-transparent hover:border-[#D5C9B8] rounded-full transition-all cursor-pointer"
                title={isIndo ? 'Keluar (Sign Out)' : 'Sign Out'}
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <div className="md:hidden flex items-center justify-around border-t border-[#E8DFD0] py-2 bg-[#FAF7F2] text-[10px] uppercase tracking-widest text-[#73665F]">
        <button
          onClick={() => onNavigate('home')}
          className={`py-1 ${currentView === 'home' ? 'text-[#8C3B45] font-semibold' : ''}`}
        >
          {isIndo ? 'Beranda' : 'Home'}
        </button>
        <button
          onClick={() => onNavigate('discover')}
          className={`py-1 ${currentView === 'discover' ? 'text-[#8C3B45] font-semibold' : ''}`}
        >
          {isIndo ? 'Jelajahi' : 'Discover'}
        </button>
        <button
          onClick={() => onNavigate('genre')}
          className={`py-1 ${currentView === 'genre' ? 'text-[#8C3B45] font-semibold' : ''}`}
        >
          {isIndo ? 'Genre' : 'Genres'}
        </button>
        <button
          onClick={handleLibraryClick}
          className={`py-1 ${currentView === 'library' ? 'text-[#8C3B45] font-semibold' : ''}`}
        >
          {isIndo ? 'Koleksi' : 'Library'} {savedCount > 0 ? `(${savedCount})` : ''}
        </button>
        {isAuthenticated ? (
          <button
            onClick={() => onNavigate('community')}
            className={`py-1 ${currentView === 'community' ? 'text-[#8C3B45] font-semibold' : ''}`}
          >
            {isIndo ? 'Komunitas' : 'Community'}
          </button>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="py-1 font-bold text-[#8C3B45]"
          >
            MASUK
          </button>
        )}
      </div>
    </header>
  );
};
