'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import Navbar from '@/components/Navbar';
import { Card, LoadingScreen } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { useI18n } from '@/store/i18nStore';

const CAT_COLORS: Record<string, string> = {
  GRAMMAR: '#3b82f6',
  VOCABULARY: '#8b5cf6',
  READING: '#10b981',
  IELTS_BASIC: '#f59e0b',
};
const CAT_LABELS: Record<string, string> = {
  GRAMMAR: 'Grammar', VOCABULARY: 'Vocabulary',
  READING: 'Reading', IELTS_BASIC: 'IELTS Basic',
};
const DIFF_COLORS: Record<string, string> = {
  BEGINNER: '#10b981', INTERMEDIATE: '#f59e0b', ADVANCED: '#ef4444',
};

// ── Mini bar chart ────────────────────────────────────────────────────────────
function BarChart({ data, valueKey, labelKey, colorKey, height = 160 }: {
  data: any[]; valueKey: string; labelKey: string; colorKey?: string; height?: number;
}) {
  if (!data || data.length === 0) return <p className="text-sm text-gray-500 py-4">No data yet</p>;
  const max = Math.max(...data.map((d) => d[valueKey] || 0), 1);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => {
        const pct = ((d[valueKey] || 0) / max) * 100;
        const color = colorKey ? (d[colorKey] || '#0ea5e9') : '#0ea5e9';
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <span className="text-[10px] text-gray-400 font-semibold">{d[valueKey]}</span>
            <div className="w-full rounded-t-lg transition-all duration-500 relative group"
              style={{ height: `${Math.max(pct, 4)}%`, background: color, opacity: 0.85 }}>
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[var(--bg2)] border border-[var(--border)] rounded px-1.5 py-0.5 text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                {d[labelKey]}
              </div>
            </div>
            <span className="text-[9px] text-gray-500 truncate w-full text-center">{String(d[labelKey]).slice(0, 6)}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Progress ring ─────────────────────────────────────────────────────────────
function Ring({ value, max = 100, color = '#0ea5e9', size = 80, label }: {
  value: number; max?: number; color?: string; size?: number; label?: string;
}) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg3)" strokeWidth={8} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
            strokeLinecap="round" strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct / 100)}
            style={{ transition: 'stroke-dashoffset 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold">{value}%</span>
        </div>
      </div>
      {label && <span className="text-[11px] text-gray-400">{label}</span>}
    </div>
  );
}

// ── Heatmap (activity calendar) ───────────────────────────────────────────────
function ActivityHeatmap({ data }: { data: { date: string; quizzes_taken: number }[] }) {
  const map = new Map(data.map((d) => [d.date, d.quizzes_taken]));
  const today = new Date();
  const days: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: map.get(key) || 0 });
  }
  const max = Math.max(...days.map((d) => d.count), 1);

  return (
    <div>
      <div className="flex gap-1 flex-wrap">
        {days.map((d) => {
          const intensity = d.count === 0 ? 0 : Math.max(0.2, d.count / max);
          return (
            <div key={d.date} title={`${d.date}: ${d.count} quiz${d.count !== 1 ? 'zes' : ''}`}
              className="w-6 h-6 rounded cursor-default transition-all"
              style={{
                background: d.count === 0 ? 'var(--bg3)' : `rgba(14,165,233,${intensity})`,
                border: `1px solid ${d.count > 0 ? 'rgba(14,165,233,0.3)' : 'var(--border)'}`,
              }}
            />
          );
        })}
      </div>
      <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
        <span>Less</span>
        {[0.1, 0.35, 0.6, 0.85, 1].map((op) => (
          <div key={op} className="w-4 h-4 rounded" style={{ background: op === 0.1 ? 'var(--bg3)' : `rgba(14,165,233,${op})` }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const { isAuth, user } = useAuthStore();
  const router = useRouter();
  const { t } = useI18n();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    api.get('/analytics/me').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, [isAuth]);

  if (loading) return <div className="min-h-screen pb-16 md:pb-0"><Navbar /><LoadingScreen /></div>;

  const totals = data?.totals || {};
  const accuracy = totals.total_questions > 0
    ? Math.round((totals.total_correct / totals.total_questions) * 100) : 0;

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">📊 My Analytics</h1>
          <p className="text-gray-400 text-sm">Your learning performance overview</p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { icon: '🎯', label: 'Total Quizzes', val: totals.total_quizzes || 0, color: 'text-sky-400' },
            { icon: '✅', label: 'Total Correct', val: totals.total_correct || 0, color: 'text-emerald-400' },
            { icon: '📈', label: 'Avg Score', val: `${totals.avg_percentage || 0}%`, color: 'text-amber-400' },
            { icon: '💯', label: 'Accuracy', val: `${accuracy}%`, color: 'text-violet-400' },
          ].map(({ icon, label, val, color }) => (
            <Card key={label} className="p-4 text-center">
              <div className="text-2xl mb-1">{icon}</div>
              <div className={clsx('text-xl font-bold', color)}>{val}</div>
              <div className="text-xs text-gray-400 mt-1">{label}</div>
            </Card>
          ))}
        </div>

        {/* Activity heatmap */}
        <Card className="p-5 mb-5">
          <h3 className="font-bold mb-4">📅 Activity (Last 30 Days)</h3>
          <ActivityHeatmap data={data?.dailyActivity || []} />
        </Card>

        <div className="grid md:grid-cols-2 gap-5 mb-5">
          {/* By category */}
          <Card className="p-5">
            <h3 className="font-bold mb-4">📚 Performance by Category</h3>
            {data?.byCategory?.length === 0 ? (
              <p className="text-sm text-gray-500">No data yet</p>
            ) : (
              <div className="space-y-4">
                {data?.byCategory?.map((c: any) => (
                  <div key={c.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{CAT_LABELS[c.category] || c.category}</span>
                      <span className="text-gray-400">{c.avg_percentage}% avg · {c.attempts} attempts</span>
                    </div>
                    <div className="w-full h-2 bg-[var(--bg3)] rounded-full overflow-hidden">
                      <div className="h-2 rounded-full transition-all duration-700"
                        style={{ width: `${c.avg_percentage}%`, background: CAT_COLORS[c.category] || '#0ea5e9' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* By difficulty */}
          <Card className="p-5">
            <h3 className="font-bold mb-4">🎯 Performance by Difficulty</h3>
            <div className="flex items-end justify-around h-40">
              {data?.byDifficulty?.length === 0 ? (
                <p className="text-sm text-gray-500">No data yet</p>
              ) : (
                data?.byDifficulty?.map((d: any) => {
                  const color = DIFF_COLORS[d.difficulty] || '#0ea5e9';
                  const pct = d.avg_percentage || 0;
                  return (
                    <div key={d.difficulty} className="flex flex-col items-center gap-2 flex-1">
                      <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                      <div className="w-full max-w-[48px] rounded-t-lg transition-all duration-700"
                        style={{ height: `${Math.max((pct / 100) * 120, 6)}px`, background: color, opacity: 0.8 }} />
                      <span className="text-[10px] text-gray-400 text-center leading-tight">
                        {d.difficulty.toLowerCase()}<br />
                        <span className="text-gray-500">{d.attempts}x</span>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-5 mb-5">
          {/* Best time of day */}
          <Card className="p-5">
            <h3 className="font-bold mb-4">🕐 Best Time to Study</h3>
            {data?.byTimeOfDay?.length === 0 ? (
              <p className="text-sm text-gray-500">No data yet</p>
            ) : (
              <div className="space-y-3">
                {(['Morning', 'Afternoon', 'Evening', 'Night'] as const).map((period) => {
                  const entry = data?.byTimeOfDay?.find((d: any) => d.time_of_day === period);
                  const icons: Record<string, string> = { Morning: '🌅', Afternoon: '☀️', Evening: '🌆', Night: '🌙' };
                  const pct = entry?.avg_percentage || 0;
                  const isTop = data?.byTimeOfDay?.length > 0 &&
                    data.byTimeOfDay.reduce((best: any, d: any) => d.avg_percentage > (best?.avg_percentage || 0) ? d : best, null)?.time_of_day === period;
                  return (
                    <div key={period} className={clsx('flex items-center gap-3 p-2.5 rounded-xl', isTop && 'bg-sky-500/8 border border-sky-500/20')}>
                      <span className="text-xl">{icons[period]}</span>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium">{period}</span>
                          <span className="text-gray-400">{pct}% {entry ? `(${entry.attempts}x)` : ''}</span>
                        </div>
                        <div className="w-full h-1.5 bg-[var(--bg3)] rounded-full overflow-hidden">
                          <div className="h-1.5 rounded-full bg-sky-500 transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      {isTop && <span className="text-xs text-sky-400 font-bold">Best</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Weakest areas + accuracy */}
          <Card className="p-5">
            <h3 className="font-bold mb-4">💪 Focus Areas</h3>
            <div className="flex justify-around mb-4">
              <Ring value={accuracy} color="#0ea5e9" label="Accuracy" />
              <Ring
                value={totals.avg_percentage || 0}
                color="#8b5cf6"
                label="Avg Score"
              />
              <Ring
                value={Math.min((user?.streak || 0) * 10, 100)}
                max={100}
                color="#f59e0b"
                label="Streak"
              />
            </div>
            {data?.weakest?.length > 0 && (
              <div className="border-t border-[var(--border)] pt-4">
                <p className="text-xs font-semibold text-gray-400 mb-2">📉 Needs improvement:</p>
                {data.weakest.map((w: any) => (
                  <div key={w.category} className="flex items-center justify-between py-1.5">
                    <span className="text-sm">{CAT_LABELS[w.category] || w.category}</span>
                    <span className="text-sm font-bold text-red-400">{w.avg_percentage}%</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Recent activity */}
        <Card className="p-5">
          <h3 className="font-bold mb-4">🕐 Recent Activity</h3>
          {!data?.recentProgress || data.recentProgress.length === 0 ? (
            <p className="text-sm text-gray-500">No activity yet — take a quiz!</p>
          ) : (
            <div className="space-y-2">
              {data.recentProgress.map((r: any, i: number) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-[var(--border)] last:border-0">
                  <div className="text-xl w-8 text-center">
                    {CAT_LABELS[r.category] ? { GRAMMAR: '📝', VOCABULARY: '📚', READING: '👁️', IELTS_BASIC: '🎓' }[r.category as string] : '❓'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.quiz_title}</p>
                    <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={clsx('text-sm font-bold', r.percentage >= 70 ? 'text-emerald-400' : r.percentage >= 50 ? 'text-sky-400' : 'text-red-400')}>
                      {r.percentage}%
                    </p>
                    <p className="text-xs text-gray-500">{r.correct_q}/{r.total_q}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
