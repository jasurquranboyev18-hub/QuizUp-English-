'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { adminApi } from '@/lib/api';

type Tab = 'dashboard' | 'users' | 'quizzes' | 'questions' | 'certificates';

// ── helpers ──────────────────────────────────────────────────────────────────
function pct(a: number, b: number) {
  if (!b) return 0;
  return Math.round((a / b) * 100);
}
function diff(today: number, yesterday: number) {
  const d = today - yesterday;
  const sign = d >= 0 ? '+' : '';
  return { text: `${sign}${d}`, positive: d >= 0 };
}
function Bar({ value, max, color = '#0ea5e9' }: { value: number; max: number; color?: string }) {
  return (
    <div style={{ background: 'var(--bg4)', borderRadius: 6, height: 6, overflow: 'hidden' }}>
      <div style={{ width: `${max ? pct(value, max) : 0}%`, background: color, height: '100%', borderRadius: 6, transition: 'width .5s' }} />
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = '#0ea5e9', delta }: any) {
  const d = delta ? diff(delta.today, delta.yesterday) : null;
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{icon}</div>
        <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600 }}>{label}</span>
        {d && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: d.positive ? '#10b981' : '#ef4444', background: d.positive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', padding: '2px 8px', borderRadius: 20 }}>{d.text} bugun</span>}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: 'monospace', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// ── Mini bar chart ────────────────────────────────────────────────────────────
function MiniChart({ data, color = '#0ea5e9', label }: { data: { date: string; count: number }[]; color?: string; label: string }) {
  const max = Math.max(...data.map(d => d.count), 1);
  const days = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 72 }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{ width: '100%', borderRadius: '4px 4px 0 0', background: color, height: `${(d.count / max) * 60}px`, minHeight: 4, transition: 'height .4s', opacity: 0.85 + 0.15 * (d.count / max) }} title={`${d.date}: ${d.count}`} />
            <div style={{ fontSize: 9, color: 'var(--text2)' }}>{days[i] || d.date?.slice(-2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Certificate ───────────────────────────────────────────────────────────────
function Certificate({ user, onClose }: { user: any; onClose: () => void }) {
  const certRef = useRef<HTMLDivElement>(null);
  const date = new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });

  function handlePrint() {
    const el = certRef.current;
    if (!el) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Sertifikat</title><style>
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700;800&display=swap');
      body { margin: 0; background: #fff; }
    </style></head><body>${el.outerHTML}</body></html>`);
    w.document.close();
    w.print();
  }

  const lvlColor = user.certColor || '#0ea5e9';
  const lvlLabel = user.certLevel || 'Beginner';

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ maxWidth: 680, width: '100%' }}>
        {/* Controls */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12, justifyContent: 'flex-end' }}>
          <button onClick={handlePrint} style={{ padding: '8px 20px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>🖨 Chop etish</button>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>✕ Yopish</button>
        </div>

        {/* Certificate body */}
        <div ref={certRef} style={{
          background: 'linear-gradient(135deg, #0f1117 0%, #1a1a2e 50%, #0f1117 100%)',
          border: `3px solid ${lvlColor}`,
          borderRadius: 20, padding: '40px 48px', fontFamily: "'Space Grotesk', sans-serif",
          position: 'relative', overflow: 'hidden',
          boxShadow: `0 0 60px ${lvlColor}40`
        }}>
          {/* Decorative corners */}
          {[['0','0','border-top-left-radius:16px'],['auto','0','border-top-right-radius:16px'],['0','auto','border-bottom-left-radius:16px'],['auto','auto','border-bottom-right-radius:16px']].map(([t,b,r],i) => (
            <div key={i} style={{ position:'absolute', top: t==='auto'?undefined:16, bottom: b==='auto'?undefined:16, left: i<2&&i%2===0?16:undefined, right: i%2===1?16:undefined, width:32, height:32, border:`2px solid ${lvlColor}80` } as any} />
          ))}

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 4, color: lvlColor, textTransform: 'uppercase', marginBottom: 8 }}>⚡ QuizUp English</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>O'qish Sertifikati</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 6 }}>Certificate of Achievement</div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${lvlColor}, transparent)`, margin: '0 0 24px' }} />

          {/* Main content */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>Ushbu sertifikat taqdim etiladi</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{user.name}</div>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>platformamizda ingliz tilini o'rganishdagi muvaffaqiyati uchun</div>
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { icon: '⭐', label: 'Daraja', value: `Level ${user.level}` },
              { icon: '✨', label: 'XP ball', value: user.xp?.toLocaleString() },
              { icon: '📝', label: "Quizlar", value: user.quiz_count },
              { icon: '🎯', label: "O'rtacha", value: `${user.avg_score}%` },
            ].map((s, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${lvlColor}30`, borderRadius: 12, padding: '12px 8px', textAlign: 'center' }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: lvlColor }}>{s.value}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Level badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <div style={{ background: `${lvlColor}20`, border: `2px solid ${lvlColor}`, borderRadius: 20, padding: '8px 24px', fontSize: 15, fontWeight: 700, color: lvlColor }}>
              🏅 {lvlLabel} Darajasi
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${lvlColor}60, transparent)`, margin: '0 0 20px' }} />

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Sana</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>{date}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: `${lvlColor}20`, border: `2px solid ${lvlColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 4px' }}>⚡</div>
              <div style={{ fontSize: 10, color: '#64748b' }}>QuizUp English</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Admin aloqa</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: lvlColor }}>+998 97 977 7981</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Input helpers ─────────────────────────────────────────────────────────────
function FInput({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>{label}</label>
      <input style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '9px 12px', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} {...rest} />
    </div>
  );
}
function FSelect({ label, options, ...rest }: { label: string; options: { value: string; label: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>{label}</label>
      <select style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '9px 12px', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} {...rest}>
        {options.map(o => <option key={o.value} value={o.value} style={{ background: 'var(--bg3)' }}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user, isAuth } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [loading, setLoading] = useState(true);

  // data
  const [stats, setStats] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [certUser, setCertUser] = useState<any>(null);

  // forms
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizForm, setQuizForm] = useState({ title: '', description: '', category: 'GRAMMAR', difficulty: 'BEGINNER', time_limit: '300', xp_reward: '20', is_daily: false });
  const [showQForm, setShowQForm] = useState(false);
  const [qForm, setQForm] = useState({ text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A', explanation: '' });

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    if (user?.role !== 'ADMIN') { router.replace('/'); return; }
    loadAll();
  }, [isAuth]);

  async function loadAll() {
    setLoading(true);
    try {
      const [s, q, u] = await Promise.all([adminApi.getStats(), adminApi.getQuizzes(), adminApi.getUsers()]);
      setStats(s.data);
      setQuizzes(q.data);
      setUsers(u.data.users || []);
      setUsersTotal(u.data.total || 0);
    } catch { toast.error('Ma\'lumot yuklanmadi'); }
    finally { setLoading(false); }
  }

  async function loadQuizQuestions(quiz: any) {
    try {
      const r = await adminApi.getQuizQuestions(quiz.id);
      setSelectedQuiz({ ...quiz, questions: r.data.questions || r.data });
    } catch { toast.error('Savollar yuklanmadi'); }
  }

  async function handleSaveQuiz(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createQuiz({ ...quizForm, time_limit: +quizForm.time_limit, xp_reward: +quizForm.xp_reward });
      toast.success('Quiz yaratildi!');
      setShowQuizForm(false);
      setQuizForm({ title: '', description: '', category: 'GRAMMAR', difficulty: 'BEGINNER', time_limit: '300', xp_reward: '20', is_daily: false });
      const r = await adminApi.getQuizzes();
      setQuizzes(r.data);
    } catch { toast.error('Xatolik yuz berdi'); }
  }

  async function handleDeleteQuiz(id: string) {
    if (!confirm('Quizni o\'chirmoqchimisiz?')) return;
    await adminApi.deleteQuiz(id);
    toast.success('Quiz o\'chirildi');
    setQuizzes(quizzes.filter(q => q.id !== id));
  }

  async function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedQuiz) return;
    try {
      await adminApi.addQuestion(selectedQuiz.id, qForm);
      toast.success('Savol qo\'shildi!');
      setShowQForm(false);
      setQForm({ text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A', explanation: '' });
      loadQuizQuestions(selectedQuiz);
    } catch { toast.error('Xatolik'); }
  }

  async function handleToggleUser(id: string) {
    try {
      const r = await adminApi.toggleUser(id);
      setUsers(users.map(u => u.id === id ? { ...u, is_active: r.data.is_active } : u));
      toast.success(r.data.is_active ? 'Foydalanuvchi faollashtirildi' : 'Foydalanuvchi bloklandi');
    } catch (e: any) { toast.error(e.response?.data?.message || 'Xatolik'); }
  }

  async function handleShowCert(userId: string) {
    try {
      const r = await adminApi.getUserCertificate(userId);
      setCertUser(r.data);
    } catch { toast.error('Sertifikat yuklanmadi'); }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 32 }}>⚙️</div>
      <div style={{ color: 'var(--text2)', fontSize: 14 }}>Admin panel yuklanmoqda...</div>
    </div>
  );

  const TABS: { key: Tab; icon: string; label: string }[] = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'users', icon: '👥', label: 'Foydalanuvchilar' },
    { key: 'quizzes', icon: '📝', label: 'Quizlar' },
    { key: 'questions', icon: '❓', label: 'Savollar' },
    { key: 'certificates', icon: '🏅', label: 'Sertifikatlar' },
  ];

  const LANG_FLAGS: Record<string, string> = { en:'🇬🇧', uz:'🇺🇿', ru:'🇷🇺', fr:'🇫🇷', de:'🇩🇪', tr:'🇹🇷', ko:'🇰🇷', es:'🇪🇸', kk:'🇰🇿', ar:'🇸🇦' };
  const LANG_NAMES: Record<string, string> = { en:'English', uz:"O'zbek", ru:'Русский', fr:'Français', de:'Deutsch', tr:'Türkçe', ko:'한국어', es:'Español', kk:'Қазақша', ar:'العربية' };

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 40px' }}>
      {certUser && <Certificate user={certUser} onClose={() => setCertUser(null)} />}

      {/* Header */}
      <div style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>⚙️ Admin Panel</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>QuizUp English boshqaruvi</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>📞 <span style={{ color: '#0ea5e9', fontWeight: 700 }}>+998 97 977 7981</span></div>
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>👤 {user?.name}</div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 4, marginBottom: 24, width: 'fit-content' }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, border: 'none', background: tab === t.key ? 'var(--bg4)' : 'transparent', color: tab === t.key ? 'var(--text)' : 'var(--text2)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && !stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '18px 20px', height: 90, opacity: 0.5 }}>
                <div style={{ height: 12, background: 'var(--bg4)', borderRadius: 6, width: '60%', marginBottom: 10 }} />
                <div style={{ height: 28, background: 'var(--bg4)', borderRadius: 6, width: '40%' }} />
              </div>
            ))}
          </div>
        )}
        {tab === 'dashboard' && stats && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Asosiy stat kartalar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              <StatCard icon="👥" label="Jami foydalanuvchilar" value={stats.totalUsers} color="#0ea5e9"
                sub={`${stats.activeUsers} faol`} delta={{ today: stats.registeredToday, yesterday: stats.registeredYesterday }} />
              <StatCard icon="🚪" label="Bugun kirganlar" value={stats.loggedInToday} color="#8b5cf6"
                sub={`Kecha: ${stats.loggedInYesterday}`} delta={{ today: stats.loggedInToday, yesterday: stats.loggedInYesterday }} />
              <StatCard icon="📝" label="Jami quizlar" value={stats.totalQuizzes} color="#10b981"
                sub={`${stats.totalResults} urinish`} delta={{ today: stats.quizzesToday, yesterday: stats.quizzesYesterday }} />
              <StatCard icon="🎯" label="O'zlashtirish farqi" value={`${stats.avgScoreYesterday}%`} color="#f59e0b"
                sub={`O'tgan kun: ${stats.avgScoreDayBefore}%`}
                delta={{ today: stats.avgScoreYesterday, yesterday: stats.avgScoreDayBefore }} />
            </div>

            {/* Grafiklar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <MiniChart data={stats.dailyLogins7 || []} color="#8b5cf6" label="Kunlik kirish (7 kun)" />
              <MiniChart data={stats.dailyRegistrations7 || []} color="#0ea5e9" label="Yangi ro'yxatlar (7 kun)" />
              <MiniChart data={stats.dailyQuizzes7 || []} color="#10b981" label="Quiz urinishlari (7 kun)" />
            </div>

            {/* Til reytingi */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>🌍 Til tanlash reytingi</div>
                {(stats.languageStats || []).map((ls: any, i: number) => (
                  <div key={ls.lang} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 18 }}>{LANG_FLAGS[ls.lang] || '🌐'}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{LANG_NAMES[ls.lang] || ls.lang}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'monospace', color: '#0ea5e9' }}>{ls.count}</span>
                      <span style={{ fontSize: 11, color: 'var(--text2)' }}>{pct(ls.count, stats.totalUsers)}%</span>
                    </div>
                    <Bar value={ls.count} max={stats.totalUsers} color={['#0ea5e9','#8b5cf6','#10b981','#f59e0b','#ef4444','#ec4899'][i % 6]} />
                  </div>
                ))}
              </div>

              {/* So'nggi faoliyat */}
              <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>⚡ So'nggi faoliyat</div>
                {(stats.recentResults || []).slice(0, 7).map((r: any, i: number) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>📝</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.user_name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.quiz_title}</div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: r.percentage >= 80 ? '#10b981' : r.percentage >= 60 ? '#f59e0b' : '#ef4444', fontFamily: 'monospace', flexShrink: 0 }}>{Math.round(r.percentage)}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kecha vs o'tgan kun taqqoslash */}
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>📅 Kecha vs O'tgan kun taqqoslov</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {[
                  { label: 'Ro\'yxatdan o\'tganlar', kecha: stats.registeredYesterday, otgan: stats.registeredToday },
                  { label: 'Saytga kirganlar', kecha: stats.loggedInYesterday, otgan: stats.loggedInToday },
                  { label: 'O\'zlashtiruv %', kecha: stats.avgScoreDayBefore, otgan: stats.avgScoreYesterday },
                ].map((row, i) => {
                  const d = row.otgan - row.kecha;
                  return (
                    <div key={i} style={{ background: 'var(--bg3)', borderRadius: 12, padding: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600, marginBottom: 10 }}>{row.label}</div>
                      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
                        <div>
                          <div style={{ fontSize: 10, color: 'var(--text2)' }}>O'tgan kun</div>
                          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: 'var(--text2)' }}>{row.kecha}</div>
                        </div>
                        <div style={{ fontSize: 18, color: 'var(--text2)', marginBottom: 4 }}>→</div>
                        <div>
                          <div style={{ fontSize: 10, color: 'var(--text2)' }}>Kecha</div>
                          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: '#0ea5e9' }}>{row.otgan}</div>
                        </div>
                        <div style={{ marginBottom: 4, marginLeft: 'auto' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: d >= 0 ? '#10b981' : '#ef4444', background: d >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', padding: '4px 10px', borderRadius: 20 }}>
                            {d >= 0 ? '+' : ''}{d}
                          </div>
                        </div>
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <Bar value={row.otgan} max={Math.max(row.otgan, row.kecha) || 1} color={d >= 0 ? '#10b981' : '#ef4444'} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === 'users' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>👥 Foydalanuvchilar</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Jami: {usersTotal} ta</div>
              </div>
            </div>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Foydalanuvchi', 'Til', 'Level / XP', 'Quizlar', "O'rtacha", 'Streak', 'Holat', 'Amallar'].map(h => (
                      <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', padding: '10px 14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: i < users.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{u.name?.[0]?.toUpperCase()}</div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text2)' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 18 }}>{LANG_FLAGS[u.preferred_language] || '🌐'}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>Lv.{u.level}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{u.xp?.toLocaleString()} XP</div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontFamily: 'monospace', fontWeight: 700 }}>{u.quiz_count || 0}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: u.avg_score >= 80 ? '#10b981' : u.avg_score >= 60 ? '#f59e0b' : '#ef4444' }}>
                          {Math.round(u.avg_score || 0)}%
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13 }}>🔥 {u.streak}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: u.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: u.is_active ? '#10b981' : '#ef4444' }}>
                          {u.is_active ? 'Faol' : 'Bloklangan'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => handleShowCert(u.id)} style={{ padding: '5px 10px', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>🏅 Sertifikat</button>
                          {u.role !== 'ADMIN' && (
                            <button onClick={() => handleToggleUser(u.id)} style={{ padding: '5px 10px', background: u.is_active ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)', color: u.is_active ? '#ef4444' : '#10b981', border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                              {u.is_active ? 'Blokla' : 'Faollash'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── QUIZZES ── */}
        {tab === 'quizzes' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>📝 Quizlar</div>
              <button onClick={() => setShowQuizForm(!showQuizForm)} style={{ padding: '9px 18px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>+ Yangi quiz</button>
            </div>
            {showQuizForm && (
              <form onSubmit={handleSaveQuiz} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Yangi quiz yaratish</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <FInput label="Sarlavha" value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} required placeholder="Quiz nomi" />
                  <FInput label="Tavsif" value={quizForm.description} onChange={e => setQuizForm({ ...quizForm, description: e.target.value })} placeholder="Qisqa tavsif" />
                  <FSelect label="Kategoriya" value={quizForm.category} onChange={e => setQuizForm({ ...quizForm, category: e.target.value })} options={[{ value: 'GRAMMAR', label: 'Grammar' }, { value: 'VOCABULARY', label: 'Vocabulary' }, { value: 'READING', label: 'Reading' }, { value: 'IELTS_BASIC', label: 'IELTS Basic' }]} />
                  <FSelect label="Qiyinlik" value={quizForm.difficulty} onChange={e => setQuizForm({ ...quizForm, difficulty: e.target.value })} options={[{ value: 'BEGINNER', label: 'Beginner' }, { value: 'INTERMEDIATE', label: 'Intermediate' }, { value: 'ADVANCED', label: 'Advanced' }]} />
                  <FInput label="Vaqt (soniya)" type="number" value={quizForm.time_limit} onChange={e => setQuizForm({ ...quizForm, time_limit: e.target.value })} />
                  <FInput label="XP mukofot" type="number" value={quizForm.xp_reward} onChange={e => setQuizForm({ ...quizForm, xp_reward: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" style={{ padding: '9px 20px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Saqlash</button>
                  <button type="button" onClick={() => setShowQuizForm(false)} style={{ padding: '9px 16px', background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Bekor</button>
                </div>
              </form>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {quizzes.map(q => (
                <div key={q.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{q.title}</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: 'rgba(14,165,233,0.15)', color: '#0ea5e9' }}>{q.category}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: q.difficulty === 'BEGINNER' ? 'rgba(16,185,129,0.15)' : q.difficulty === 'INTERMEDIATE' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)', color: q.difficulty === 'BEGINNER' ? '#10b981' : q.difficulty === 'INTERMEDIATE' ? '#f59e0b' : '#ef4444' }}>{q.difficulty}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12, fontSize: 12, color: 'var(--text2)' }}>
                    <span>❓ {q.question_count || 0} savol</span>
                    <span>🎯 {q.attempt_count || 0} urinish</span>
                    <span>✨ {q.xp_reward} XP</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setTab('questions'); loadQuizQuestions(q); }} style={{ flex: 1, padding: '7px 0', background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Savollar</button>
                    <button onClick={() => handleDeleteQuiz(q.id)} style={{ padding: '7px 12px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer' }}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── QUESTIONS ── */}
        {tab === 'questions' && (
          <div>
            {!selectedQuiz ? (
              <div style={{ textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>❓</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Quiz tanlang</div>
                <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 20 }}>Savollarni ko'rish uchun avval "Quizlar" bo'limidan quiz tanlang</div>
                <button onClick={() => setTab('quizzes')} style={{ padding: '10px 24px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Quizlarga o'tish</button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <button onClick={() => setSelectedQuiz(null)} style={{ padding: '7px 14px', background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 9, fontSize: 13, cursor: 'pointer' }}>← Orqaga</button>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{selectedQuiz.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{(selectedQuiz.questions || []).length} ta savol</div>
                  </div>
                  <button onClick={() => setShowQForm(!showQForm)} style={{ marginLeft: 'auto', padding: '9px 18px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>+ Savol qo'shish</button>
                </div>
                {showQForm && (
                  <form onSubmit={handleSaveQuestion} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 16 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Yangi savol</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                      <div style={{ gridColumn: '1 / -1' }}><FInput label="Savol matni" value={qForm.text} onChange={e => setQForm({ ...qForm, text: e.target.value })} required placeholder="Savol..." /></div>
                      <FInput label="A variant" value={qForm.option_a} onChange={e => setQForm({ ...qForm, option_a: e.target.value })} required />
                      <FInput label="B variant" value={qForm.option_b} onChange={e => setQForm({ ...qForm, option_b: e.target.value })} required />
                      <FInput label="C variant" value={qForm.option_c} onChange={e => setQForm({ ...qForm, option_c: e.target.value })} required />
                      <FInput label="D variant" value={qForm.option_d} onChange={e => setQForm({ ...qForm, option_d: e.target.value })} required />
                      <FSelect label="To'g'ri javob" value={qForm.correct_answer} onChange={e => setQForm({ ...qForm, correct_answer: e.target.value })} options={['A','B','C','D'].map(v => ({ value: v, label: `${v} variant` }))} />
                      <FInput label="Izoh (ixtiyoriy)" value={qForm.explanation} onChange={e => setQForm({ ...qForm, explanation: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button type="submit" style={{ padding: '9px 20px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Saqlash</button>
                      <button type="button" onClick={() => setShowQForm(false)} style={{ padding: '9px 16px', background: 'var(--bg3)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Bekor</button>
                    </div>
                  </form>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(selectedQuiz.questions || []).map((q: any, i: number) => (
                    <div key={q.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{q.text}</div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                            {['A','B','C','D'].map(opt => (
                              <div key={opt} style={{ fontSize: 12, padding: '5px 10px', borderRadius: 8, background: q.correct_answer === opt ? 'rgba(16,185,129,0.12)' : 'var(--bg3)', color: q.correct_answer === opt ? '#10b981' : 'var(--text2)', border: `1px solid ${q.correct_answer === opt ? 'rgba(16,185,129,0.3)' : 'transparent'}` }}>
                                <strong>{opt}:</strong> {q[`option_${opt.toLowerCase()}`]}
                              </div>
                            ))}
                          </div>
                        </div>
                        <button onClick={async () => { if (!confirm('O\'chirilsinmi?')) return; await adminApi.deleteQuestion(q.id); loadQuizQuestions(selectedQuiz); toast.success('O\'chirildi'); }} style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'none', borderRadius: 7, fontSize: 12, cursor: 'pointer', flexShrink: 0 }}>🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── SERTIFIKATLAR ── */}
        {tab === 'certificates' && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>🏅 Foydalanuvchi sertifikatlari</div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>Foydalanuvchi darajasiga qarab dinamik sertifikat yaratiladi va chop etiladi</div>
            </div>
            {/* Cert level guide */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {[
                { level: '1-4', label: 'Beginner', color: '#10b981', icon: '🌱', desc: 'Boshlang\'ich daraja' },
                { level: '5-9', label: 'Intermediate', color: '#0ea5e9', icon: '📈', desc: 'O\'rta daraja' },
                { level: '10+', label: 'Advanced', color: '#f59e0b', icon: '🏆', desc: 'Yuqori daraja' },
              ].map(c => (
                <div key={c.label} style={{ background: 'var(--bg2)', border: `1px solid ${c.color}30`, borderRadius: 14, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${c.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{c.icon}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: c.color }}>{c.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>Level {c.level} · {c.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Foydalanuvchi', 'Daraja', 'XP', 'Quizlar', "O'rtacha", 'Sertifikat turi', 'Amal'].map(h => (
                      <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', padding: '10px 14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => {
                    const certLevel = u.level >= 10 ? 'Advanced' : u.level >= 5 ? 'Intermediate' : 'Beginner';
                    const certColor = u.level >= 10 ? '#f59e0b' : u.level >= 5 ? '#0ea5e9' : '#10b981';
                    return (
                      <tr key={u.id} style={{ borderBottom: i < users.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>{u.name?.[0]?.toUpperCase()}</div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--text2)' }}>{LANG_FLAGS[u.preferred_language] || '🌐'} {u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 700, color: '#f59e0b' }}>Lv.{u.level}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, fontFamily: 'monospace' }}>{u.xp?.toLocaleString()}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, fontFamily: 'monospace' }}>{u.quiz_count || 0}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: u.avg_score >= 80 ? '#10b981' : '#f59e0b' }}>{Math.round(u.avg_score || 0)}%</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${certColor}15`, color: certColor, border: `1px solid ${certColor}30` }}>{certLevel}</span>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <button onClick={() => handleShowCert(u.id)} style={{ padding: '6px 14px', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                            🏅 Ko'rish
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
