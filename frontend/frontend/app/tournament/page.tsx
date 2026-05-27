'use client';
import { API_URL as API } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import axios from 'axios';


function Countdown({ endsAt }: { endsAt: string }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) { setTime('Tugadi'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTime(`${h}s ${m}d ${s}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{time}</span>;
}

export default function TournamentPage() {
  const { isAuth, token: accessToken } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [myRank, setMyRank] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const r = await axios.get(`${API}/tournament/current`);
      const d = r.data.data || r.data;
      setData(d);
      if (isAuth && d.current) {
        const rr = await axios.get(`${API}/tournament/${d.current.id}/my-rank`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setMyRank(rr.data.data || rr.data);
      }
    } catch { toast.error('Ma\'lumot yuklanmadi'); }
    finally { setLoading(false); }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 32 }}>⏳</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🏆</div>
        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Haftalik Turnir</h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Har juma kecha boshlanadi — yakshanba kechagacha davom etadi</p>
      </div>

      {data?.current ? (
        <>
          {/* Aktiv turnir */}
          <div style={{ background: 'linear-gradient(135deg,rgba(139,92,246,0.2),rgba(14,165,233,0.15))', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 20, padding: '1.5rem', marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Aktiv turnir</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{data.current.title}</div>
            <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text2)' }}>
              <span>⏱ Qoldi: <Countdown endsAt={data.current.ends_at} /></span>
            </div>
            {/* Mukofotlar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 16 }}>
              {[
                { prize: data.current.prize_1st, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                { prize: data.current.prize_2nd, color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
                { prize: data.current.prize_3rd, color: '#b47850', bg: 'rgba(180,120,80,0.1)' },
              ].map((p, i) => (
                <div key={i} style={{ background: p.bg, borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: p.color, fontWeight: 700 }}>{p.prize}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Mening o'rnim */}
          {isAuth && myRank && (
            <div style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 14, padding: '1rem', marginBottom: 16, display: 'flex', gap: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0ea5e9' }}>#{myRank.rank || '—'}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>O'rnim</div>
              </div>
              <div style={{ width: 1, background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#f59e0b' }}>{myRank.score || 0}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>Ball</div>
              </div>
              <div style={{ width: 1, background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#10b981' }}>{myRank.quizzes_done || 0}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>Quiz</div>
              </div>
            </div>
          )}

          {/* Leaderboard */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: 14, fontWeight: 600 }}>🏅 Reyting</div>
            {(data.leaderboard || []).slice(0, 10).map((u: any, i: number) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', background: i < 3 ? `rgba(${i===0?'245,158,11':i===1?'148,163,184':'180,120,80'},0.05)` : 'transparent' }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i < 3 ? 16 : 12, fontWeight: 700, flexShrink: 0 }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>Lv.{u.level} · {u.quizzes_done} quiz</div>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#0ea5e9', fontFamily: 'monospace' }}>{u.score}</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Hozir aktiv turnir yo'q</div>
          {data?.next && (
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              Keyingi turnir: <strong style={{ color: '#0ea5e9' }}>{new Date(data.next.starts_at).toLocaleDateString('uz-UZ')}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
