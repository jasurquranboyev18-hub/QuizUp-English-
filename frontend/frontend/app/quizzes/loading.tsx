export default function QuizzesLoading() {
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 860, margin: '0 auto' }}>
      <div style={{ height: 32, width: 180, background: 'var(--bg3)', borderRadius: 8, marginBottom: 8, animation: 'pulse 1.5s infinite' }} />
      <div style={{ height: 16, width: 260, background: 'var(--bg3)', borderRadius: 6, marginBottom: 24, opacity: 0.6, animation: 'pulse 1.5s infinite' }} />

      {/* Category filter skeleton */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ height: 36, width: 100, background: 'var(--bg3)', borderRadius: 10, animation: 'pulse 1.5s infinite', animationDelay: `${i*0.1}s` }} />
        ))}
      </div>

      {/* Quiz cards skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: 14 }}>
        {[1,2,3,4,5,6].map(i => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem', animation: 'pulse 1.5s infinite', animationDelay: `${i*0.08}s` }}>
            <div style={{ height: 22, width: 22, background: 'var(--bg3)', borderRadius: '50%', marginBottom: 10 }} />
            <div style={{ height: 18, width: '75%', background: 'var(--bg3)', borderRadius: 6, marginBottom: 8 }} />
            <div style={{ height: 13, width: '50%', background: 'var(--bg3)', borderRadius: 5, opacity: 0.6 }} />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
