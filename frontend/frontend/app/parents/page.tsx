'use client';
import { API_URL as API } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';


export default function ParentsPage() {
  const { isAuth, token: accessToken } = useAuthStore();
  const router = useRouter();
  const [children, setChildren] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<any>(null);

  const headers = { Authorization: `Bearer ${accessToken}` };

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    loadChildren();
  }, [isAuth]);

  async function loadChildren() {
    try {
      const r = await axios.get(`${API}/parents/children`, { headers });
      setChildren(r.data.data || r.data);
    } catch { toast.error('Yuklanmadi'); }
  }

  async function addChild(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      await axios.post(`${API}/parents/add-child`, { email }, { headers });
      toast.success('Farzand qo\'shildi!');
      setEmail('');
      loadChildren();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Xatolik'); }
    finally { setAdding(false); }
  }

  async function removeChild(childId: string) {
    if (!confirm('O\'chirilsinmi?')) return;
    await axios.delete(`${API}/parents/remove-child/${childId}`, { headers });
    setChildren(children.filter(c => c.id !== childId));
    toast.success('O\'chirildi');
  }

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: 28, marginBottom: 6 }}>👨‍👩‍👧‍👦</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Ota-ona paneli</h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Farzandingizning ingliz tili progressini kuzating</p>
      </div>

      {/* Farzand qo'shish */}
      <form onSubmit={addChild} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem', marginBottom: 20, display: 'flex', gap: 10 }}>
        <input
          value={email} onChange={e => setEmail(e.target.value)}
          placeholder="Farzandingiz emaili..."
          aria-label="Farzand email manzili"
          type="email" required
          style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'inherit' }}
        />
        <button type="submit" disabled={adding} style={{ padding: '10px 20px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
          {adding ? '...' : '+ Qo\'shish'}
        </button>
      </form>

      {/* Farzandlar */}
      {children.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text2)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👶</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Hali farzand qo'shilmagan</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>Farzandingiz emailini kiriting</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {children.map((child: any) => (
            <div key={child.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 18, overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                  {child.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{child.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>{child.email}</div>
                </div>
                <button onClick={() => setSelected(selected?.id === child.id ? null : child)} style={{ padding: '6px 14px', background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  {selected?.id === child.id ? 'Yopish' : 'Batafsil'}
                </button>
                <button onClick={() => removeChild(child.id)} style={{ padding: '6px 10px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer' }}>🗑</button>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0 }}>
                {[
                  { label: 'Daraja', value: `Lv.${child.level}`, color: '#f59e0b' },
                  { label: 'Streak', value: `🔥 ${child.streak}`, color: '#f97316' },
                  { label: 'Jami quiz', value: child.stats?.total_quizzes || 0, color: '#0ea5e9' },
                  { label: "O'rtacha", value: `${Math.round(child.stats?.avg_score || 0)}%`, color: child.stats?.avg_score >= 70 ? '#10b981' : '#f59e0b' },
                ].map((s, i) => (
                  <div key={i} style={{ padding: '10px', textAlign: 'center', borderRight: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Batafsil */}
              {selected?.id === child.id && (
                <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text2)' }}>📋 So'nggi quizlar</div>
                  {(child.recentQuizzes || []).length === 0 ? (
                    <div style={{ fontSize: 13, color: 'var(--text2)' }}>Hali quiz yechmagan</div>
                  ) : (
                    child.recentQuizzes.map((q: any, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{q.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>{new Date(q.created_at).toLocaleDateString('uz-UZ')}</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: q.percentage >= 70 ? '#10b981' : '#f59e0b' }}>{Math.round(q.percentage)}%</div>
                      </div>
                    ))
                  )}

                  {/* Haftalik faollik */}
                  {(child.weeklyActivity || []).length > 0 && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text2)' }}>📅 Haftalik faollik</div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 60 }}>
                        {child.weeklyActivity.map((d: any, i: number) => (
                          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <div style={{ width: '100%', borderRadius: '3px 3px 0 0', background: '#0ea5e9', height: `${Math.min(d.count * 12, 50)}px`, minHeight: 4 }} title={`${d.avg}% o'rtacha`} />
                            <div style={{ fontSize: 9, color: 'var(--text2)' }}>{new Date(d.date).toLocaleDateString('uz-UZ', { weekday: 'short' })}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
