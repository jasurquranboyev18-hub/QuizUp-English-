'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { useAuthStore } from '@/store/authStore';
import { quizzesApi, leaderboardApi, authApi } from '@/lib/api';
import { useI18n } from '@/store/i18nStore';
import Navbar from '@/components/Navbar';
import QuizCard from '@/components/QuizCard';
import { StatCard, AdBanner, Card } from '@/components/ui';
import { QuizGridSkeleton, StatsSkeleton } from '@/components/Skeletons';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import type { Quiz, LeaderboardEntry } from '@/types';

export default function HomePage() {
  const { user, isAuth, setAuth } = useAuthStore();
  const { t } = useI18n();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [topUsers, setTopUsers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  async function load() {
    try {
      const [qRes, lbRes, meRes] = await Promise.all([
        quizzesApi.list(), leaderboardApi.global(5), authApi.me(),
      ]);
      // Handle both wrapped ({data: ...}) and unwrapped responses
      setQuizzes(qRes.data?.data ?? qRes.data);
      setTopUsers(lbRes.data?.data ?? lbRes.data);
      const me = meRes.data?.data ?? meRes.data;
      if (me) setAuth(me, Cookies.get('accessToken') || '', Cookies.get('refreshToken') || '');
    } catch (e: any) {
      setError(e.message || 'Failed to load');
    } finally { setLoading(false); }
  }

  if (!isAuth || !user) return null;

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <AdBanner slot="home-top" className="mb-6" />

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">
            {t('home.welcome')}, <span className="text-gradient">{user.name.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-gray-400">{t('home.subtitle')}</p>
        </div>

        {/* Stats */}
        {loading ? <StatsSkeleton /> : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <StatCard icon="⭐" label={t('stats.level')} value={user.level} color="text-amber-400" />
            <StatCard icon="✨" label={t('stats.xp')} value={user.xp} color="text-violet-400" />
            <StatCard icon="🏆" label={t('stats.score')} value={user.total_score} color="text-sky-400" />
            <StatCard icon="🔥" label={t('stats.streak')} value={user.streak} color="text-orange-400" />
          </div>
        )}

        {/* Daily banner */}
        <Link href="/quiz/daily">
          <div className="relative overflow-hidden rounded-2xl p-6 mb-6 bg-gradient-to-r from-violet-600 to-sky-700 cursor-pointer hover:scale-[1.01] transition-transform">
            <div className="absolute inset-0 bg-white/5 pointer-events-none" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70 mb-1">
                🌅 {t('home.todaysChallenge')}
              </p>
              <h2 className="text-2xl font-bold text-white mb-1">{t('home.dailyTitle')}</h2>
              <p className="text-white/75 text-sm mb-4">{t('home.dailyDesc')}</p>
              <span className="inline-block bg-white/20 hover:bg-white/30 transition-colors rounded-full px-5 py-2 text-sm font-semibold text-white">
                {t('home.startNow')}
              </span>
            </div>
          </div>
        </Link>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-400 text-sm">Failed to load content</p>
              <button onClick={load} className="text-xs text-red-300 hover:text-red-200 mt-0.5">
                Retry →
              </button>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quizzes */}
          <ErrorBoundary>
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{t('home.allQuizzes')}</h2>
                <Link href="/quizzes" className="text-sm text-sky-400 hover:text-sky-300">
                  {t('home.viewAll')}
                </Link>
              </div>
              {loading ? <QuizGridSkeleton /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quizzes.slice(0, 4).map((q) => <QuizCard key={q.id} quiz={q} />)}
                </div>
              )}
            </div>
          </ErrorBoundary>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">🏆 {t('home.topPlayers')}</h3>
                <Link href="/leaderboard" className="text-xs text-sky-400">Full →</Link>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2,3,4,5].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-[var(--bg3)] rounded-lg animate-pulse" />
                    <div className="flex-1 h-4 bg-[var(--bg3)] rounded animate-pulse" />
                    <div className="w-8 h-4 bg-[var(--bg3)] rounded animate-pulse" />
                  </div>
                ))}</div>
              ) : (
                <div className="space-y-3">
                  {topUsers.map((u, i) => (
                    <div key={u.id} className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        i === 0 ? 'bg-amber-400 text-black' :
                        i === 1 ? 'bg-gray-400 text-black' :
                        i === 2 ? 'bg-amber-700 text-white' :
                        'bg-[var(--bg4)] text-gray-300'
                      }`}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{u.name}</p>
                        <p className="text-xs text-gray-400">Lv.{u.level}</p>
                      </div>
                      <span className="text-sm font-bold text-sky-400 flex-shrink-0">{u.total_score}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {user.badges && user.badges.length > 0 && (
              <Card className="p-5">
                <h3 className="font-bold mb-3">🎖 {t('home.myBadges')}</h3>
                <div className="flex flex-wrap gap-2">
                  {user.badges.slice(0, 6).map((b) => (
                    <div key={b.id} className="bg-[var(--bg3)] rounded-xl px-3 py-2 text-center" title={b.description}>
                      <div className="text-xl">{b.icon}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{b.name.replace(/_/g, ' ')}</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <AdBanner slot="home-sidebar" vertical />
          </div>
        </div>
      </main>
    </div>
  );
}
