'use client';
import { API_URL as API } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';


export default function ReferralPage() {
  const { isAuth, token: accessToken } = useAuthStore();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    axios.get(`${API}/referral/my-code`, { headers: { Authorization: `Bearer ${accessToken}` } })
      .then(r => setData(r.data.data || r.data))
      .catch(() => toast.error('Ma\'lumot yuklanmadi'));
  }, [isAuth]);

  function copyLink() {
    if (!data?.link) return;
    navigator.clipboard.writeText(data.link);
    setCopied(true);
    toast.success('Havola nusxalandi!');
    setTimeout(() => setCopied(false), 2000);
  }

  function shareToTelegram() {
    const text = encodeURIComponent(`🎓 QuizUp English orqali ingliz tilini bepul o'rgan!\n\nMening havolam: ${data?.link}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(data?.link)}&text=${text}`, '_blank');
  }

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🎁</div>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Do'stni taklif qil</h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Har bir do'st uchun <span style={{ color: '#f59e0b', fontWeight: 700 }}>+100 XP</span> olasiz!</p>
      </div>

      {data && (
        <>
          {/* Havola */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem', marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8, fontWeight: 600 }}>SIZNING HAVOLANGIZ</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 10, padding: '10px 14px', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#0ea5e9' }}>
                {data.link}
              </div>
              <button onClick={copyLink} style={{ padding: '10px 16px', background: copied ? 'rgba(16,185,129,0.2)' : '#0ea5e9', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', flexShrink: 0 }}>
                {copied ? '✓' : 'Nusxa'}
              </button>
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <button onClick={shareToTelegram} style={{ flex: 1, padding: '10px', background: 'rgba(14,165,233,0.15)', color: '#0ea5e9', border: '1px solid rgba(14,165,233,0.3)', borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                ✈️ Telegramda ulashish
              </button>
            </div>
          </div>

          {/* Statistika */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#0ea5e9' }}>{data.referrals?.length || 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Taklif qilindi</div>
            </div>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#f59e0b' }}>{data.totalEarned || 0} XP</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Jami XP topildi</div>
            </div>
          </div>

          {/* Qo'shilganlar */}
          {data.referrals?.length > 0 && (
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem' }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>👥 Taklif qilganlaringiz</div>
              {data.referrals.map((r: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < data.referrals.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>
                    {r.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>{new Date(r.created_at).toLocaleDateString('uz-UZ')}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b' }}>+100 XP</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
