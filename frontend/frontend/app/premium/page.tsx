'use client';
import { API_URL as API } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';


const FEATURES_FREE = [
  'Kuniga 5 ta quiz',
  'Leaderboard',
  'Asosiy statistika',
  'Oddiy sertifikat',
];
const FEATURES_PREMIUM = [
  'Cheksiz quiz ✓',
  'Reklamasiz ✓',
  'AI savol generatsiya ✓',
  'Batafsil statistika ✓',
  'PDF sertifikat ✓',
  'Haftalik turnir bonus ✓',
  'Parents dashboard ✓',
  'Telegram eslatma ✓',
];

export default function PremiumPage() {
  const { isAuth, token: accessToken } = useAuthStore();
  const router = useRouter();
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState('monthly');

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    axios.get(`${API}/payment/status`, { headers: { Authorization: `Bearer ${accessToken}` } })
      .then(r => setStatus(r.data.data || r.data))
      .catch(() => {});
  }, [isAuth]);

  async function pay(provider: 'payme' | 'click') {
    setLoading(true);
    try {
      const r = await axios.post(`${API}/payment/${provider}/${plan}`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const d = r.data.data || r.data;
      window.open(d.link, '_blank');
      toast.success('To\'lov sahifasi ochildi!');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Xatolik');
    } finally { setLoading(false); }
  }

  const plans = [
    { key: 'monthly',   label: 'Oylik',   price: "9,900 so'm",  per: '/oy',    badge: '' },
    { key: 'quarterly', label: '3 oylik', price: "24,900 so'm", per: '/3 oy',  badge: '💰 Tejamkor' },
    { key: 'yearly',    label: 'Yillik',  price: "79,900 so'm", per: '/yil',   badge: '🔥 Eng yaxshi' },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>⭐</div>
        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Premium</h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Cheksiz o'rgan, reklamasiz, AI bilan</p>
      </div>

      {/* Agar premium bo'lsa */}
      {status?.isPremium && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 16, padding: '1.25rem', marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#10b981' }}>Siz Premium foydalanuvchisiz!</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>
            Muddati: {new Date(status.premiumUntil).toLocaleDateString('uz-UZ')} gacha
          </div>
        </div>
      )}

      {/* Plan tanlash */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
        {plans.map(p => (
          <div key={p.key} onClick={() => setPlan(p.key)} style={{
            background: plan === p.key ? 'rgba(14,165,233,0.12)' : 'var(--bg2)',
            border: `2px solid ${plan === p.key ? '#0ea5e9' : 'var(--border)'}`,
            borderRadius: 14, padding: '1rem', textAlign: 'center', cursor: 'pointer',
            transition: 'all .15s', position: 'relative',
          }}>
            {p.badge && (
              <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: '#0ea5e9', color: 'white', fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 20, whiteSpace: 'nowrap' }}>{p.badge}</div>
            )}
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{p.label}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: plan === p.key ? '#0ea5e9' : 'var(--text)' }}>{p.price}</div>
            <div style={{ fontSize: 11, color: 'var(--text2)' }}>{p.per}</div>
          </div>
        ))}
      </div>

      {/* To'lov tugmalari */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
        <button onClick={() => pay('payme')} disabled={loading} style={{ padding: '14px', background: '#1CBF77', color: 'white', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
          💳 Payme orqali
        </button>
        <button onClick={() => pay('click')} disabled={loading} style={{ padding: '14px', background: '#2196F3', color: 'white', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 15, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
          💳 Click orqali
        </button>
      </div>

      {/* Taqqoslash */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text2)' }}>Bepul</div>
          {FEATURES_FREE.map((f, i) => (
            <div key={i} style={{ fontSize: 13, padding: '5px 0', color: 'var(--text2)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>· {f}</div>
          ))}
        </div>
        <div style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.08),rgba(139,92,246,0.08))', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 16, padding: '1.25rem' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#0ea5e9' }}>⭐ Premium</div>
          {FEATURES_PREMIUM.map((f, i) => (
            <div key={i} style={{ fontSize: 13, padding: '5px 0', color: '#10b981', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{f}</div>
          ))}
        </div>
      </div>

      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text2)', marginTop: 16 }}>
        Savollar? <a href="https://t.me/quranboyev_08" target="_blank" style={{ color: '#0ea5e9' }}>@quranboyev_08</a> ga yozing
      </p>
    </div>
  );
}
