export default function GlobalLoading() {
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 860, margin: '0 auto' }}>
      {/* Header skeleton */}
      <div style={{ height: 28, width: 200, background: 'var(--bg3)', borderRadius: 8, marginBottom: 12, animation: 'pulse 1.5s infinite' }} />
      <div style={{ height: 16, width: 320, background: 'var(--bg3)', borderRadius: 6, marginBottom: 32, opacity: 0.6, animation: 'pulse 1.5s infinite' }} />

      {/* Cards skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: 14 }}>
        {[1,2,3,4,5,6].map(i => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.25rem', animation: 'pulse 1.5s infinite', animationDelay: `${i * 0.1}s` }}>
            <div style={{ height: 20, width: '60%', background: 'var(--bg3)', borderRadius: 6, marginBottom: 10 }} />
            <div style={{ height: 14, width: '90%', background: 'var(--bg3)', borderRadius: 5, marginBottom: 6, opacity: 0.7 }} />
            <div style={{ height: 14, width: '70%', background: 'var(--bg3)', borderRadius: 5, opacity: 0.5 }} />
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
