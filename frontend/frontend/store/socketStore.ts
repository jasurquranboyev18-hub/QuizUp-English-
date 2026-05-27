'use client';
import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { create } from 'zustand';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

// ── Notification store ────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  createdAt: string;
  read: boolean;
}

interface NotifState {
  notifications: Notification[];
  unreadCount: number;
  onlineCount: number;
  connected: boolean;
  addNotification: (n: Omit<Notification, 'id' | 'read'>) => void;
  markAllRead: () => void;
  setOnlineCount: (n: number) => void;
  setConnected: (c: boolean) => void;
}

export const useNotifStore = create<NotifState>((set) => ({
  notifications: [],
  unreadCount: 0,
  onlineCount: 0,
  connected: false,

  addNotification: (n) =>
    set((s) => {
      const notif: Notification = { ...n, id: Date.now().toString(), read: false };
      return {
        notifications: [notif, ...s.notifications].slice(0, 50),
        unreadCount: s.unreadCount + 1,
      };
    }),

  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  setOnlineCount: (onlineCount) => set({ onlineCount }),
  setConnected: (connected) => set({ connected }),
}));

// ── Socket singleton ───────────────────────────────────────────────────────────
let socketInstance: Socket | null = null;

export function useSocket() {
  const { addNotification, setOnlineCount, setConnected } = useNotifStore();
  const initialized = useRef(false);

  const connect = useCallback(() => {
    const token = Cookies.get('token');
    if (!token || initialized.current) return;
    initialized.current = true;

    const WS_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1')
      .replace('/api/v1', '');

    socketInstance = io(`${WS_URL}/ws`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      setConnected(true);
    });

    socketInstance.on('disconnect', () => {
      setConnected(false);
    });

    socketInstance.on('connected', (data: { message: string; onlineCount: number }) => {
      setOnlineCount(data.onlineCount);
    });

    socketInstance.on('online_count', (data: { count: number }) => {
      setOnlineCount(data.count);
    });

    socketInstance.on('notification', (notif: Omit<Notification, 'id' | 'read'>) => {
      addNotification(notif);
      // Show toast for important notifications
      const icons: Record<string, string> = {
        LEVEL_UP: '⬆️',
        NEW_BADGE: '🎖',
        STREAK_REMINDER: '🔥',
        DAILY_READY: '🌅',
        LEADERBOARD_UPDATE: '🏆',
        QUIZ_COMPLETE: '✅',
      };
      toast(
        `${icons[notif.type] || '🔔'} ${notif.title}: ${notif.message}`,
        { duration: 4000 },
      );
    });

    socketInstance.on('leaderboard_update', (data: any) => {
      // Leaderboard real-time update — handled by LeaderboardPage listener
      window.dispatchEvent(new CustomEvent('leaderboard_update', { detail: data }));
    });

    return () => {
      socketInstance?.disconnect();
      socketInstance = null;
      initialized.current = false;
      setConnected(false);
    };
  }, [addNotification, setOnlineCount, setConnected]);

  const disconnect = useCallback(() => {
    socketInstance?.disconnect();
    socketInstance = null;
    initialized.current = false;
    setConnected(false);
  }, [setConnected]);

  const subscribeLeaderboard = useCallback(() => {
    socketInstance?.emit('subscribe_leaderboard');
  }, []);

  const unsubscribeLeaderboard = useCallback(() => {
    socketInstance?.emit('unsubscribe_leaderboard');
  }, []);

  return { connect, disconnect, subscribeLeaderboard, unsubscribeLeaderboard, socket: socketInstance };
}
