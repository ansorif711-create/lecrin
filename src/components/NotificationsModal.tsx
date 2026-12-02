import React from 'react';
import { NotificationItem, Story } from '../types';
import { Bell, Check, BookOpen, Sparkles, MessageCircle, Clock, X, CheckCheck } from 'lucide-react';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNotificationClick: (notif: NotificationItem) => void;
  language: 'en' | 'id';
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
  language,
}) => {
  if (!isOpen) return null;
  const isIndo = language === 'id';

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'new_chapter':
      case 'new_story':
        return <Sparkles className="w-4 h-4 text-[#8C3B45]" />;
      case 'reading_reminder':
        return <BookOpen className="w-4 h-4 text-[#B38E5A]" />;
      case 'community':
        return <MessageCircle className="w-4 h-4 text-[#3D5A45]" />;
      case 'story_update':
      default:
        return <Clock className="w-4 h-4 text-[#73665F]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-end p-4 sm:p-6">
      <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-md shadow-2xl rounded-xs mt-14 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E8DFD0] flex items-center justify-between bg-[#F5F0EA]">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#8C3B45]" />
            <h3 className="font-serif text-lg text-[#23201E] font-medium">
              {isIndo ? 'Pemberitahuan' : 'Notifications'}
            </h3>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 bg-[#8C3B45] text-white text-[10px] font-mono rounded-full">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="text-[10px] uppercase tracking-wider text-[#8C3B45] hover:underline flex items-center gap-1 cursor-pointer font-medium"
              >
                <CheckCheck className="w-3 h-3" />
                <span>{isIndo ? 'Tandai Semua Dibaca' : 'Mark all read'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="max-h-[460px] overflow-y-auto divide-y divide-[#E8DFD0]">
          {notifications.length === 0 ? (
            <div className="text-center py-16 px-6">
              <Bell className="w-8 h-8 text-[#A6998E] mx-auto mb-3 opacity-40" />
              <h4 className="font-serif text-lg text-[#23201E] mb-1">
                {isIndo ? 'Semua Sudah Terbaca' : "You're all caught up."}
              </h4>
              <p className="text-xs text-[#8C7E78] font-light">
                {isIndo
                  ? 'Belum ada kabar terbaru dari novel atau penulis yang Anda ikuti.'
                  : 'No new updates from your stories or followed authors.'}
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (!item.read) onMarkAsRead(item.id);
                  onNotificationClick(item);
                }}
                className={`p-4 flex items-start gap-3.5 transition-colors cursor-pointer group ${
                  item.read ? 'bg-[#FAF7F2] hover:bg-[#F2ECE1]' : 'bg-[#F4ECE1]/60 hover:bg-[#F0E6D8]'
                }`}
              >
                <div className="p-2 bg-white/80 rounded-full border border-[#E8DFD0] shrink-0 mt-0.5">
                  {getIcon(item.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h5 className="font-serif text-sm font-medium text-[#23201E] group-hover:text-[#8C3B45] transition-colors truncate">
                      {item.title}
                    </h5>
                    <span className="text-[10px] text-[#A6998E] shrink-0 font-sans">
                      {item.createdAt}
                    </span>
                  </div>

                  <p className="text-xs text-[#584D47] font-light leading-relaxed line-clamp-2">
                    {item.message}
                  </p>
                </div>

                {!item.read && (
                  <span className="w-2 h-2 rounded-full bg-[#8C3B45] mt-1.5 shrink-0" />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
