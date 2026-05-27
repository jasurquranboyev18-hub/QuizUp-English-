'use client';
import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center', padding: '2rem', background: '#0a0a0f', color: '#f1f5f9' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>⚠️</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Xatolik yuz berdi</h2>
      <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32, maxWidth: 400 }}>
        Kutilmagan xatolik. Sahifani yangilab ko'ring yoki bosh sahifaga qayting.
      </p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={reset} style={{ padding: '12px 24px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
          🔄 Qayta urinish
        </button>
        <Link href="/" style={{ padding: '12px 24px', background: 'rgba(14,165,233,0.12)', color: '#0ea5e9', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
          🏠 Bosh sahifa
        </Link>
      </div>
    </div>
  );
}
