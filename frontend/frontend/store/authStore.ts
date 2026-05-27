import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import { setTokens, clearTokens } from '@/lib/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;   // kept for backward compat
  isAuth: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  patchUser: (data: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuth: false,

      setAuth: (user, accessToken, refreshToken) => {
        setTokens(accessToken, refreshToken);
        set({ user, token: accessToken, isAuth: true });
      },

      patchUser: (data) =>
        set((s) => ({ user: s.user ? { ...s.user, ...data } : null })),

      logout: () => {
        const refresh = Cookies.get('refreshToken');
        if (refresh) {
          // Fire-and-forget logout
          fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/auth/logout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json',
              Authorization: `Bearer ${Cookies.get('accessToken')}` },
            body: JSON.stringify({ refreshToken: refresh }),
          }).catch(() => {});
        }
        clearTokens();
        set({ user: null, token: null, isAuth: false });
        window.location.href = '/login';
      },
    }),
    {
      name: 'quizup-auth',
      partialize: (s) => ({ user: s.user, isAuth: s.isAuth }),
    },
  ),
);
