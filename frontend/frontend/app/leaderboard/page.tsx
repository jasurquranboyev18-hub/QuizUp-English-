'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import Navbar from '@/components/Navbar';
import { AdBanner, Card, LoadingScreen, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { leaderboardApi } from '@/lib/api';
import type { LeaderboardEntry } from '@/types';

type Tab = 'global' | 'daily';

export default function LeaderboardPage() {
  const { isAuth, user } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<{ rank: number; total_score: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    leaderboardApi.myRank().then((r) => setMyRank(r.data)).catch(() => {});
    loadTab('global');
  }, [isAuth]);

  async function loadTab(t: Tab) {
    setLoading(true);
    try {
      const res = t === 'global' ? await leaderboardApi.global() : await leaderboardApi.daily();
      setEntries(res.data.map((e: any) => ({ ...e, isMe: e.id === user?.id })));
    } finally { setLoading(false); }
  }

  function switchTab(t: Tab) {
    setTab(t);
    loadTab(t);
  }

  const rankBg = (rank: number) =>
    rank === 1 ? 'bg-amber-400 text-black' :
    rank === 2 ? 'bg-gray-400 text-black' :
    rank === 3 ? 'bg-amber-700 text-white' :
    'bg-[var(--bg4)] text-gray-300';

  const rankIcon = (rank: number) =>
    rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">🏆 Leaderboard</h1>
          {myRank && (
            <Card className="px-5 py-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Your Rank</p>
              <p className="text-2xl font-bold text-sky-400">#{myRank.rank}</p>
            </Card>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[var(--bg2)] border border-[var(--border)] rounded-xl mb-6">
          {(['global', 'daily'] as Tab[]).map((t) => (
            <button key={t} onClick={() => switchTab(t)}
              className={clsx(
                'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all',
                tab === t ? 'bg-sky-500 text-white' : 'text-gray-400 hover:text-white',
              )}
            >
              {t === 'global' ? '🌍 Global' : '📅 Today'}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? <LoadingScreen /> : entries.length === 0 ? (
          <EmptyState icon="📊" title="No data yet" desc="Complete quizzes to appear here!" />
        ) : (
          <div className="space-y-2">
            {entries.map((e) => (
              <div key={e.id} className={clsx(
                'flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all',
                e.isMe ? 'border-sky-500 bg-sky-500/6' : 'border-transparent bg-[var(--bg2)] hover:border-[var(--border)]',
              )}>
                {/* Rank */}
                <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0', rankBg(e.rank))}>
                  {rankIcon(e.rank)}
                </div>
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {(e.name || '?')[0].toUpperCase()}
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">{e.name}</span>
                    {e.isMe && <span className="text-xs text-sky-400 font-semibold">(you)</span>}
                    {e.badge_icons?.slice(0, 3).map((icon, i) => (
                      <span key={i} className="text-sm">{icon}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">
                    Level {e.level}{e.streak && e.streak > 2 ? ` · 🔥${e.streak}` : ''}
                  </p>
                </div>
                {/* Score */}
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sky-400">
                    {tab === 'daily' ? e.daily_score : e.total_score}
                  </p>
                  <p className="text-xs text-gray-500">pts</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <AdBanner slot="leaderboard-bottom" className="mt-8" />
      </main>
    </div>
  );
}
