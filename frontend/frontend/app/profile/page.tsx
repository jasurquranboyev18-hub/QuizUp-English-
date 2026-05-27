'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import Navbar from '@/components/Navbar';
import { Card, Btn, Input, LoadingScreen, EmptyState } from '@/components/ui';
import Cookies from 'js-cookie';
import { useAuthStore } from '@/store/authStore';
import { authApi, usersApi, resultsApi } from '@/lib/api';
import type { User } from '@/types';

const LEVEL_XP = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500, 7500];
const CAT_EMOJI: Record<string, string> = {
  GRAMMAR: '📝', VOCABULARY: '📚', READING: '👁️', IELTS_BASIC: '🎓',
};

function xpProgress(xp: number, level: number) {
  const cur = LEVEL_XP[level - 1] ?? 0;
  const next = LEVEL_XP[level] ?? LEVEL_XP[LEVEL_XP.length - 1];
  return { cur, next, pct: next > cur ? Math.round(((xp - cur) / (next - cur)) * 100) : 100 };
}

type Tab = 'overview' | 'history' | 'badges';

export default function ProfilePage() {
  const { user, isAuth, setAuth, token, logout } = useAuthStore();
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('overview');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  async function load() {
    try {
      const [meRes, histRes, statsRes] = await Promise.all([
        authApi.me(),
        resultsApi.history().catch(() => ({ data: [] })),
        resultsApi.stats().catch(() => ({ data: null })),
      ]);
      setProfile(meRes.data);
      setHistory(histRes.data);
      setStats(statsRes.data);
      setEditName(meRes.data.name);
      if (token) setAuth(meRes.data, Cookies.get('accessToken') || '', Cookies.get('refreshToken') || '');
    } finally { setLoading(false); }
  }

  async function saveName() {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      await usersApi.updateProfile({ name: editName.trim() });
      setProfile((p) => p ? { ...p, name: editName.trim() } : p);
      if (profile) setAuth({ ...profile, name: editName.trim() }, Cookies.get('accessToken') || '', Cookies.get('refreshToken') || '');
      toast.success('Name updated!');
      setEditing(false);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  }

  if (loading || !profile) return (
    <div className="min-h-screen pb-16 md:pb-0"><Navbar /><LoadingScreen /></div>
  );

  const lvl = profile.level || 1;
  const { cur, next, pct } = xpProgress(profile.xp, lvl);
  const joined = new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">

        {/* Profile header card */}
        <Card className="p-6 mb-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center text-3xl font-bold">
                {profile.name[0].toUpperCase()}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-amber-400 text-black text-[11px] font-bold px-2 py-0.5 rounded-full">
                Lv.{lvl}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              {editing ? (
                <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-[var(--bg3)] border border-sky-500 rounded-xl px-3 py-1.5 text-white font-bold text-xl outline-none w-full max-w-[200px]"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && saveName()}
                  />
                  <Btn size="sm" onClick={saveName} loading={saving}>Save</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setEditing(false)}>✕</Btn>
                </div>
              ) : (
                <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                  <h1 className="text-2xl font-bold">{profile.name}</h1>
                  <button onClick={() => setEditing(true)} className="text-gray-500 hover:text-gray-300 transition-colors text-sm">✏️</button>
                </div>
              )}
              <p className="text-sm text-gray-400 mb-0.5">{profile.email}</p>
              {profile.phone && <p className="text-xs text-gray-500 mb-0.5">{profile.phone}</p>}
              <p className="text-xs text-gray-500">Member since {joined}</p>
            </div>

            {/* Streak */}
            <div className="text-center flex-shrink-0">
              <div className="text-3xl">🔥</div>
              <div className="text-2xl font-bold leading-none">{profile.streak || 0}</div>
              <div className="text-xs text-gray-400 mt-0.5">day streak</div>
            </div>
          </div>

          {/* XP bar */}
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>Level {lvl}</span>
              <span>{profile.xp} / {next} XP</span>
              <span>Level {lvl + 1}</span>
            </div>
            <div className="w-full h-2.5 bg-[var(--bg3)] rounded-full overflow-hidden">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-sky-500 to-violet-500 transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-center text-xs text-gray-500 mt-1">{pct}% to next level</p>
          </div>
        </Card>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-sky-400">{profile.total_score}</div>
            <div className="text-xs text-gray-400 mt-1">Total Score</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-400">{stats?.total_quizzes ?? 0}</div>
            <div className="text-xs text-gray-400 mt-1">Quizzes Done</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-amber-400">{stats?.avg_percentage ?? 0}%</div>
            <div className="text-xs text-gray-400 mt-1">Avg. Score</div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[var(--bg2)] border border-[var(--border)] rounded-xl mb-5">
          {(['overview', 'history', 'badges'] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={clsx(
                'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all capitalize',
                tab === t ? 'bg-sky-500 text-white' : 'text-gray-400 hover:text-white',
              )}
            >
              {t === 'overview' ? '📊 Overview' : t === 'history' ? '📜 History' : '🎖 Badges'}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'overview' && (
          <div className="space-y-4 animate-fadeup">
            <Card className="p-5">
              <h3 className="font-bold mb-4">Account Info</h3>
              {[
                { k: 'Email', v: profile.email },
                { k: 'Phone', v: profile.phone || 'Not set' },
                { k: 'Role', v: profile.role },
                { k: 'Level', v: `Level ${lvl}` },
                { k: 'XP', v: `${profile.xp} XP` },
                { k: 'Streak', v: `${profile.streak || 0} days 🔥` },
              ].map(({ k, v }) => (
                <div key={k} className="flex justify-between py-2.5 border-b border-[var(--border)] last:border-0">
                  <span className="text-sm text-gray-400">{k}</span>
                  <span className="text-sm font-medium">{v}</span>
                </div>
              ))}
            </Card>
            {profile.role === 'ADMIN' && (
              <Btn variant="ghost" className="w-full border-violet-500/30 text-violet-400" onClick={() => router.push('/admin')}>
                ⚙️ Admin Panel
              </Btn>
            )}
            <Btn variant="danger" className="w-full" onClick={logout}>Sign Out</Btn>
          </div>
        )}

        {tab === 'history' && (
          <div className="animate-fadeup">
            {history.length === 0 ? (
              <EmptyState icon="📜" title="No history yet" desc="Take your first quiz!" />
            ) : (
              <div className="space-y-2">
                {history.map((r: any) => (
                  <div key={r.id} className="flex items-center gap-3 bg-[var(--bg2)] border border-[var(--border)] rounded-xl p-4">
                    <div className="text-2xl w-10 text-center flex-shrink-0">{CAT_EMOJI[r.category] || '❓'}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{r.quiz_title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(r.created_at).toLocaleDateString()} · {r.correct_q}/{r.total_q} correct
                      </p>
                    </div>
                    <div className={clsx(
                      'text-lg font-bold flex-shrink-0',
                      r.percentage >= 70 ? 'text-emerald-400' : r.percentage >= 50 ? 'text-sky-400' : 'text-red-400',
                    )}>
                      {r.percentage}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'badges' && (
          <div className="animate-fadeup">
            {!profile.badges || profile.badges.length === 0 ? (
              <EmptyState icon="🎖" title="No badges yet" desc="Complete quizzes to earn badges!" />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {profile.badges.map((b) => (
                  <Card key={b.id} className="p-5 text-center hover:border-violet-500/40 transition-colors">
                    <div className="text-4xl mb-2">{b.icon}</div>
                    <p className="font-semibold text-sm mb-1">{b.name.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-gray-400">{b.description}</p>
                    {b.earned_at && (
                      <p className="text-[10px] text-gray-600 mt-2">{new Date(b.earned_at).toLocaleDateString()}</p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
