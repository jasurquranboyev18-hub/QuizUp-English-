'use client';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      textAlign: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glows */}
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(14,165,233,0.06)', top: '20%', left: '30%', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'rgba(139,92,246,0.06)', bottom: '20%', right: '25%', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Big 404 */}
        <div style={{
          fontSize: 'clamp(80px, 20vw, 140px)',
          fontWeight: 800,
          lineHeight: 1,
          background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: 16,
          fontFamily: 'monospace',
        }}>404</div>

        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>
          Sahifa topilmadi
        </div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 32, maxWidth: 360 }}>
          Siz qidirayotgan sahifa mavjud emas yoki ko'chirilgan bo'lishi mumkin.
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" style={{
            padding: '12px 24px',
            background: '#0ea5e9',
            color: 'white',
            borderRadius: 12,
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: 14,
          }}>
            🏠 Bosh sahifaga
          </Link>
          <Link href="/quizzes" style={{
            padding: '12px 24px',
            background: 'rgba(14,165,233,0.12)',
            color: '#0ea5e9',
            border: '1px solid rgba(14,165,233,0.25)',
            borderRadius: 12,
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: 14,
          }}>
            📚 Quizlar
          </Link>
        </div>
      </div>
    </div>
  );
}
