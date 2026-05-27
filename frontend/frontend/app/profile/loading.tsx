export default function ProfileLoading() {
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 700, margin: '0 auto' }}>
      {/* Hero skeleton */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: '1.5rem', display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20, animation: 'pulse 1.5s infinite' }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--bg3)', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ height: 22, width: 180, background: 'var(--bg3)', borderRadius: 7, marginBottom: 8 }} />
          <div style={{ height: 14, width: 140, background: 'var(--bg3)', borderRadius: 5, marginBottom: 12, opacity: 0.6 }} />
          <div style={{ height: 6, width: 240, background: 'var(--bg3)', borderRadius: 10 }} />
        </div>
      </div>
      {/* Badges skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 20 }}>
        {[1,2,3,4,5,6,7,8].map(i => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 8px', textAlign: 'center', animation: 'pulse 1.5s infinite', animationDelay: `${i*0.06}s` }}>
            <div style={{ width: 32, height: 32, background: 'var(--bg3)', borderRadius: '50%', margin: '0 auto 6px' }} />
            <div style={{ height: 10, width: '70%', background: 'var(--bg3)', borderRadius: 4, margin: '0 auto' }} />
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  );
}
