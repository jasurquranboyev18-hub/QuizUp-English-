'use client';
import { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';
import { useNotifStore } from '@/store/socketStore';
import { useI18n } from '@/store/i18nStore';

const TYPE_ICONS: Record<string, string> = {
  LEVEL_UP: '⬆️',
  NEW_BADGE: '🎖',
  STREAK_REMINDER: '🔥',
  DAILY_READY: '🌅',
  LEADERBOARD_UPDATE: '🏆',
  QUIZ_COMPLETE: '✅',
};

export default function NotificationBell() {
  const { notifications, unreadCount, markAllRead } = useNotifStore();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleOpen() {
    setOpen(!open);
    if (!open && unreadCount > 0) {
      setTimeout(markAllRead, 1500);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        className="relative w-9 h-9 flex items-center justify-center bg-[var(--bg3)] border border-[var(--border)] rounded-xl hover:border-sky-500 transition-colors"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[var(--bg2)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
            <h3 className="font-bold text-sm">{t('notifications.title')}</h3>
            {notifications.length > 0 && (
              <button onClick={markAllRead} className="text-xs text-sky-400 hover:text-sky-300 transition-colors">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-10 text-center">
                <div className="text-3xl mb-2">🔕</div>
                <p className="text-sm font-semibold text-gray-300">{t('notifications.empty')}</p>
                <p className="text-xs text-gray-500 mt-1">{t('notifications.emptyDesc')}</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={clsx(
                    'flex items-start gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0 transition-colors',
                    !n.read && 'bg-sky-500/5',
                  )}
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICONS[n.type] || '🔔'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold leading-tight">{n.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-snug">{n.message}</p>
                    <p className="text-[10px] text-gray-600 mt-1">
                      {new Date(n.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-sky-500 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
