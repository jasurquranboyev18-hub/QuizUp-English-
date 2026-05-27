'use client';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">📬</div>
          <h1 className="text-3xl font-bold mb-2">Biz bilan bog'laning</h1>
          <p className="text-gray-400 text-sm">Savollar, takliflar yoki hamkorlik uchun murojaat qiling</p>
        </div>

        {/* Owner card */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(139,92,246,0.08))',
          border: '1px solid rgba(14,165,233,0.2)',
          borderRadius: 24,
          padding: '32px',
          marginBottom: 20,
        }}>
          {/* Avatar + name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 }}>
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 30, fontWeight: 700, color: 'white', flexShrink: 0,
            }}>J</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Jasur Quranboyev</div>
              <div style={{ fontSize: 13, color: '#94a3b8' }}>⚡ QuizUp English — asoschisi</div>
            </div>
          </div>

          {/* Contact items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Telegram */}
            <a
              href="https://t.me/quranboyev_08"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 18px',
                background: 'rgba(14,165,233,0.08)',
                border: '1px solid rgba(14,165,233,0.2)',
                borderRadius: 14,
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.15s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(14,165,233,0.15)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(14,165,233,0.08)')}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'rgba(14,165,233,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>✈️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>Telegram</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#0ea5e9' }}>@quranboyev_08</div>
              </div>
              <div style={{ fontSize: 18, color: '#0ea5e9' }}>→</div>
            </a>

            {/* Phone */}
            <a
              href="tel:+998979777981"
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 18px',
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: 14,
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.15s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(16,185,129,0.15)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(16,185,129,0.08)')}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'rgba(16,185,129,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>📞</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>Telefon</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#10b981' }}>+998 97 977 7981</div>
              </div>
              <div style={{ fontSize: 18, color: '#10b981' }}>→</div>
            </a>

            {/* Working hours */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 18px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.15)',
              borderRadius: 14,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'rgba(245,158,11,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>🕐</div>
              <div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>Ish vaqti</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#f59e0b' }}>24/7 — Doimo murojaat qiling</div>
              </div>
            </div>
          </div>
        </div>

        {/* Ad banner — Google AdSense */}
        <div style={{
          background: 'var(--bg2)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: '12px',
          marginBottom: 20,
          minHeight: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {/* AdSense kodi shu yerga qo'yiladi: */}
          {/* <ins className="adsbygoogle"
                style={{ display: 'block' }}
                data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
                data-ad-slot="XXXXXXXXXX"
                data-ad-format="auto"
                data-full-width-responsive="true" /> */}
          <div style={{ fontSize: 11, color: '#4b5563', letterSpacing: 1 }}>REKLAMA</div>
        </div>

        {/* Back link */}
        <div style={{ textAlign: 'center' }}>
          <Link href="/" style={{
            fontSize: 13, color: '#0ea5e9', textDecoration: 'none', fontWeight: 600,
          }}>← Bosh sahifaga qaytish</Link>
        </div>

      </div>
    </div>
  );
}
