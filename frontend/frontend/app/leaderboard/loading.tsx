export default function LeaderboardLoading() {
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ height: 32, width: 200, background: 'var(--bg3)', borderRadius: 8, marginBottom: 24, animation: 'pulse 1.5s infinite' }} />
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
        {[1,2,3,4,5,6,7,8].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', animation: 'pulse 1.5s infinite', animationDelay: `${i*0.07}s` }}>
            <div style={{ width: 32, height: 32, background: 'var(--bg3)', borderRadius: 8, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, width: '40%', background: 'var(--bg3)', borderRadius: 5, marginBottom: 5 }} />
              <div style={{ height: 11, width: '25%', background: 'var(--bg3)', borderRadius: 4, opacity: 0.6 }} />
            </div>
            <div style={{ height: 18, width: 60, background: 'var(--bg3)', borderRadius: 6 }} />
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  );
}
