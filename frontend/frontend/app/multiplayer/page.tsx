'use client';
import { API_URL as API } from '@/lib/api';
import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';


type Screen = 'menu' | 'create' | 'lobby' | 'playing' | 'results';

export default function MultiplayerPage() {
  const { isAuth, token, user } = useAuthStore();
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>('menu');
  const [code, setCode] = useState('');
  const [room, setRoom] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState('');
  const [loading, setLoading] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [pollInterval, setPollInterval] = useState<any>(null);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    axios.get(`${API}/quizzes`, { headers }).then(r => setQuizzes(r.data.data || r.data || [])).catch(() => {});
  }, [isAuth]);

  const pollRoom = useCallback(async (roomCode: string) => {
    try {
      const r = await axios.get(`${API}/multiplayer/room/${roomCode}`, { headers });
      const d = r.data.data || r.data;
      setRoom(d);
      if (d.status === 'playing' && screen !== 'playing') setScreen('playing');
      if (d.status === 'finished' && screen !== 'results') {
        setScreen('results');
        clearInterval(pollInterval);
      }
    } catch {}
  }, [screen, headers, pollInterval]);

  useEffect(() => {
    if ((screen === 'lobby' || screen === 'playing') && code) {
      const id = setInterval(() => pollRoom(code), 2000);
      setPollInterval(id);
      return () => clearInterval(id);
    }
  }, [screen, code]);

  async function createRoom() {
    if (!selectedQuiz) { toast.error('Quiz tanlang'); return; }
    setLoading(true);
    try {
      const r = await axios.post(`${API}/multiplayer/create`, { quizId: selectedQuiz }, { headers });
      const d = r.data.data || r.data;
      setRoom(d);
      setCode(d.code);
      setScreen('lobby');
      toast.success(`Xona yaratildi! Kod: ${d.code}`);
    } catch (e: any) { toast.error(e.response?.data?.message || 'Xatolik'); }
    finally { setLoading(false); }
  }

  async function joinRoom() {
    if (!joinCode.trim()) { toast.error('Kodni kiriting'); return; }
    setLoading(true);
    try {
      const r = await axios.post(`${API}/multiplayer/join/${joinCode.toUpperCase()}`, {}, { headers });
      const d = r.data.data || r.data;
      setRoom(d);
      setCode(joinCode.toUpperCase());
      setScreen('lobby');
    } catch (e: any) { toast.error(e.response?.data?.message || 'Xona topilmadi'); }
    finally { setLoading(false); }
  }

  async function setReady() {
    await axios.post(`${API}/multiplayer/ready/${code}`, {}, { headers });
    toast.success('Tayyor!');
    pollRoom(code);
  }

  async function startGame() {
    try {
      await axios.post(`${API}/multiplayer/start/${code}`, {}, { headers });
      setScreen('playing');
    } catch (e: any) { toast.error(e.response?.data?.message || 'Kamida 2 o\'yinchi kerak'); }
  }

  function leaveRoom() {
    clearInterval(pollInterval);
    setRoom(null); setCode(''); setScreen('menu'); setJoinCode('');
  }

  const myPlayer = room?.players?.find((p: any) => p.userId === user?.id);
  const isHost = room?.hostId === user?.id;
  const lb = room?.players ? [...room.players].sort((a: any, b: any) => b.score - a.score) : [];

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 600, margin: '0 auto' }}>

      {/* MENU */}
      {screen === 'menu' && (
        <>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>⚔️</div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Multiplayer</h1>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Do'stlaringiz bilan real vaqt rejimida musobaqa qiling!</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
            <div onClick={() => setScreen('create')} style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.15),rgba(139,92,246,0.1))', border: '1px solid rgba(14,165,233,0.3)', borderRadius: 18, padding: '1.5rem', textAlign: 'center', cursor: 'pointer', transition: 'transform .15s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'none')}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🏠</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Xona yaratish</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Do'stlaringizni taklif qiling</div>
            </div>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 18, padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🚪</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Xonaga kirish</div>
              <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="ABCD12" maxLength={6}
                style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', color: 'var(--text)', fontSize: 18, textAlign: 'center', outline: 'none', fontFamily: 'monospace', fontWeight: 700, letterSpacing: 4, marginBottom: 8, boxSizing: 'border-box' }} />
              <button onClick={joinRoom} disabled={loading} style={{ width: '100%', padding: '8px', background: '#10b981', color: 'white', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                Kirish →
              </button>
            </div>
          </div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem 1.25rem' }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>⚡ Qoidalar</div>
            {['2-8 ta o\'yinchi bir xonada', 'Har bir to\'g\'ri javob uchun 100 ball + tezlik bonusi', 'Tezroq javob bersangiz, ko\'proq ball', 'Eng ko\'p ball yig\'gan g\'alaba qozonadi'].map((r, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--text2)', padding: '4px 0', display: 'flex', gap: 8 }}>
                <span style={{ color: '#0ea5e9' }}>·</span> {r}
              </div>
            ))}
          </div>
        </>
      )}

      {/* CREATE */}
      {screen === 'create' && (
        <>
          <button onClick={() => setScreen('menu')} style={{ fontSize: 13, color: '#0ea5e9', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, marginBottom: 20, padding: 0 }}>← Orqaga</button>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>🏠 Yangi xona</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {quizzes.map((q: any) => (
              <div key={q.id} onClick={() => setSelectedQuiz(q.id)} style={{ background: selectedQuiz === q.id ? 'rgba(14,165,233,0.12)' : 'var(--bg2)', border: `2px solid ${selectedQuiz === q.id ? '#0ea5e9' : 'var(--border)'}`, borderRadius: 14, padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{q.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>{q.category} · {q.question_count || 0} savol</div>
                </div>
                {selectedQuiz === q.id && <span style={{ color: '#0ea5e9', fontSize: 18 }}>✓</span>}
              </div>
            ))}
          </div>
          <button onClick={createRoom} disabled={loading || !selectedQuiz} style={{ width: '100%', padding: '14px', background: selectedQuiz ? '#0ea5e9' : 'var(--bg3)', color: 'white', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 15, cursor: selectedQuiz ? 'pointer' : 'not-allowed', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Yaratilmoqda...' : 'Xona yaratish →'}
          </button>
        </>
      )}

      {/* LOBBY */}
      {screen === 'lobby' && room && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, marginBottom: 2 }}>Xona kodi</div>
              <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'monospace', letterSpacing: 8, color: '#0ea5e9' }}>{code}</div>
            </div>
            <button onClick={() => { navigator.clipboard.writeText(code); toast.success('Kod nusxalandi!'); }} style={{ marginLeft: 'auto', padding: '8px 14px', background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>📋 Nusxa</button>
          </div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1rem', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text2)' }}>👥 O'yinchilar ({room.players?.length}/8)</div>
            {(room.players || []).map((p: any) => (
              <div key={p.userId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{p.name?.[0]?.toUpperCase()}</div>
                <div style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{p.name} {p.userId === room.hostId ? '👑' : ''}</div>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: p.ready ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)', color: p.ready ? '#10b981' : 'var(--text2)' }}>{p.ready ? '✓ Tayyor' : 'Kutilmoqda'}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {!myPlayer?.ready && (
              <button onClick={setReady} style={{ flex: 1, padding: '12px', background: '#10b981', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>✓ Tayyor</button>
            )}
            {isHost && (
              <button onClick={startGame} disabled={room.players?.length < 2} style={{ flex: 1, padding: '12px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer', opacity: room.players?.length < 2 ? 0.5 : 1 }}>
                ▶ Boshlash
              </button>
            )}
            <button onClick={leaveRoom} style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'none', borderRadius: 12, cursor: 'pointer' }}>✕</button>
          </div>
        </>
      )}

      {/* PLAYING */}
      {screen === 'playing' && room && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>Savol {room.currentQuestion + 1}/{room.totalQuestions}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>⭐ {myPlayer?.score || 0} ball</div>
          </div>
          {/* Leaderboard real time */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem', marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, marginBottom: 8 }}>🏆 Joriy reyting</div>
            {lb.map((p: any, i: number) => (
              <div key={p.userId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                <span style={{ fontSize: 13, fontWeight: 700, width: 20, color: i === 0 ? '#f59e0b' : 'var(--text2)' }}>#{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13, fontWeight: p.userId === user?.id ? 700 : 500, color: p.userId === user?.id ? '#0ea5e9' : 'var(--text)' }}>{p.name}</span>
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'monospace', color: '#f59e0b' }}>{p.score}</span>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 13 }}>
            Quizga o'ting va javob bering — natijalar avtomatik yangilanadi
          </div>
        </>
      )}

      {/* RESULTS */}
      {screen === 'results' && room && (
        <>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🏁</div>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>O'yin tugadi!</h2>
          </div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
            {lb.map((p: any, i: number) => (
              <div key={p.userId} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', background: i === 0 ? 'rgba(245,158,11,0.06)' : 'transparent' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i < 3 ? 20 : 13, fontWeight: 700 }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name} {p.userId === user?.id ? '(siz)' : ''}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>{p.answers} ta javob</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#f59e0b', fontFamily: 'monospace' }}>{p.score}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={leaveRoom} style={{ flex: 1, padding: '12px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>
              🔄 Qayta o'ynash
            </button>
          </div>
        </>
      )}
    </div>
  );
}
