'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { clsx } from 'clsx';
import { useAuthStore } from '@/store/authStore';
import { useI18n, LANGUAGES } from '@/store/i18nStore';
import { useSocket, useNotifStore } from '@/store/socketStore';
import LangSwitcher from './LangSwitcher';
import NotificationBell from './NotificationBell';
import PWAInstaller from './PWAInstaller';

export default function Navbar() {
  const { user, isAuth, logout } = useAuthStore();
  const { t } = useI18n();
  const { connect, disconnect } = useSocket();
  const { connected } = useNotifStore();
  const path = usePathname();

  // Connect WebSocket when authenticated
  useEffect(() => {
    if (isAuth) {
      connect();
      return () => disconnect();
    }
  }, [isAuth]);

  const links = [
    { href: '/',            label: t('nav.home') },
    { href: '/quizzes',     label: t('nav.quizzes') },
    { href: '/leaderboard', label: t('nav.leaderboard') },
    { href: '/tournament',  label: '🏆 Turnir' },
    { href: '/multiplayer', label: '⚔️ Multiplayer' },
    { href: '/blog',        label: '📖 Blog' },
    { href: '/analytics',   label: '📊 Analytics' },
    { href: '/profile',     label: t('nav.profile') },
    { href: '/referral',    label: '🎁 Taklif' },
    { href: '/premium',     label: '⭐ Premium' },
    { href: '/parents',     label: '👨‍👩‍👧 Ota-ona' },
    { href: '/contact',     label: '📬 Aloqa' },
  ];

  const mobileLinks = [
    { href: '/',            label: t('nav.home'),         icon: '🏠' },
    { href: '/quizzes',     label: t('nav.quizzes'),      icon: '📝' },
    { href: '/leaderboard', label: t('nav.leaderboard'),  icon: '🏆' },
    { href: '/analytics',   label: 'Stats',               icon: '📊' },
    { href: '/profile',     label: t('nav.profile'),      icon: '👤' },
    { href: '/tournament',  label: 'Turnir',              icon: '🏆' },
    { href: '/multiplayer', label: 'Multiplayer',         icon: '⚔️' },
    { href: '/blog',        label: 'Blog',                icon: '📖' },
    { href: '/referral',    label: 'Taklif',              icon: '🎁' },
    { href: '/premium',     label: 'Premium',             icon: '⭐' },
    { href: '/parents',     label: 'Ota-ona',             icon: '👨‍👩‍👧' },
    { href: '/contact',     label: 'Aloqa',               icon: '📬' },
  ];

  return (
    <>
      <nav aria-label="Asosiy navigatsiya" className="sticky top-0 z-50 bg-[#0a0a0f]/85 backdrop-blur-xl border-b border-white/5 px-4">
        <div className="max-w-6xl mx-auto h-[60px] flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-gradient select-none flex items-center gap-1.5">
            ⚡ QuizUp English
            {connected && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Connected" />
            )}
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href}
                className={clsx(
                  'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                  path === l.href ? 'bg-[var(--bg3)] text-white' : 'text-gray-400 hover:text-white hover:bg-[var(--bg3)]',
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          {user && (
            <div className="flex items-center gap-2">
              <span className="hidden sm:flex items-center gap-1.5 bg-[var(--bg3)] border border-[var(--border)] rounded-full px-3 py-1.5 text-sm">
                <span className="text-violet-400">✨</span>
                <span className="font-semibold">{user.xp} XP</span>
              </span>
              <NotificationBell />
              <LangSwitcher />
              <Link href="/profile">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center font-bold text-sm cursor-pointer hover:opacity-90 transition-opacity">
                  {user.name[0].toUpperCase()}
                </div>
              </Link>
              <button onClick={logout} className="hidden sm:block text-xs text-gray-500 hover:text-red-400 transition-colors">
                {t('nav.signOut')}
              </button>
            </div>
          )}
          {!user && (
            <div className="flex items-center gap-2">
              <LangSwitcher />
            </div>
          )}
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav aria-label="Mobil navigatsiya" className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--bg2)] border-t border-white/5 flex">
        {mobileLinks.map((l) => (
          <Link key={l.href} href={l.href}
            className={clsx(
              'flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors',
              path === l.href ? 'text-sky-400' : 'text-gray-500',
            )}
          >
            <span className="text-lg">{l.icon}</span>
            <span>{l.label}</span>
          </Link>
        ))}
      </nav>

      <PWAInstaller />
    </>
  );
}
