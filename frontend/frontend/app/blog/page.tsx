'use client';
import Link from 'next/link';


export const POSTS = [
  {
    slug: 'ielts-7-qanday-olaman',
    title: 'IELTS 7.0 ni qanday olaman — 30 kunlik reja',
    excerpt: 'IELTS dan 7 ball olish uchun hech narsa kerak emas — faqat to\'g\'ri reja va kundalik mashq. Mana 30 kunlik batafsil yo\'l xaritasi.',
    category: 'IELTS',
    readTime: '8 daqiqa',
    date: '2026-05-20',
    emoji: '🎯',
    color: '#f59e0b',
  },
  {
    slug: 'present-perfect-vs-past-simple',
    title: 'Present Perfect vs Past Simple — farqini abadiy yodlang',
    excerpt: 'Ko\'pchilik ingliz tili o\'rganuvchilar bu ikki zamoni aralashtirib yuboradi. Mana oddiy qoida — uni bilsangiz, hech qachon xato qilmaysiz.',
    category: 'Grammar',
    readTime: '5 daqiqa',
    date: '2026-05-18',
    emoji: '📝',
    color: '#0ea5e9',
  },
  {
    slug: 'kuniga-10-yangi-soz',
    title: 'Kuniga 10 ta yangi so\'z yodlashning eng samarali usuli',
    excerpt: 'Spaced repetition, mnemonika va kontekst — uch usulni birlashtirsangiz, so\'z boyligingiz oyiga 300 ta so\'zga ko\'tariladi.',
    category: 'Vocabulary',
    readTime: '6 daqiqa',
    date: '2026-05-15',
    emoji: '📚',
    color: '#8b5cf6',
  },
  {
    slug: 'ingliz-tilida-gaplashish-qorquvi',
    title: 'Ingliz tilida gaplashishdan qo\'rqmang — 5 ta amaliy maslahat',
    excerpt: 'Speaking imtihonida ko\'pchilik sustkashlik qiladi. Ammo bu ko\'nikmani uyda mashq qilish mumkin — hatto ingliz tili so\'zlashuv sherigi bo\'lmasa ham.',
    category: 'Speaking',
    readTime: '7 daqiqa',
    date: '2026-05-12',
    emoji: '🎤',
    color: '#10b981',
  },
  {
    slug: 'conditional-sentences-ozbek',
    title: 'Conditional Sentences — Shartli gaplar o\'zbek tilida',
    excerpt: 'Zero, First, Second, Third conditional — ularning farqi va qachon ishlatilishi. Misollar bilan tushuntirildi.',
    category: 'Grammar',
    readTime: '6 daqiqa',
    date: '2026-05-10',
    emoji: '🔀',
    color: '#0ea5e9',
  },
  {
    slug: 'ielts-writing-task-2',
    title: 'IELTS Writing Task 2 uchun 10 ta muhim ibora',
    excerpt: 'Examinerlar bu iboralarni ko\'rsalar ball qo\'shadilar. Ularni yod oling va esseylaringizda ishlating.',
    category: 'IELTS',
    readTime: '5 daqiqa',
    date: '2026-05-08',
    emoji: '✍️',
    color: '#f59e0b',
  },
];

export default function BlogPage() {
  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 860, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ fontSize: 13, color: '#0ea5e9', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>📖 Blog</div>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 10, lineHeight: 1.2 }}>
          Ingliz tili o'rganish<br />
          <span style={{ background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>bo'yicha maqolalar</span>
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 15, maxWidth: 520 }}>
          IELTS, Grammar, Vocabulary va Speaking bo'yicha bepul qo'llanmalar. Har hafta yangi maqola.
        </p>
      </div>

      {/* Featured post */}
      <Link href={`/blog/${POSTS[0].slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block', marginBottom: 20 }}>
        <div style={{
          background: `linear-gradient(135deg, rgba(245,158,11,0.12), rgba(139,92,246,0.08))`,
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: 20,
          padding: '2rem',
          transition: 'transform .15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>{POSTS[0].category}</span>
            <span style={{ fontSize: 11, color: 'var(--text2)' }}>⭐ Tanlangan</span>
            <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 'auto' }}>⏱ {POSTS[0].readTime}</span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10, lineHeight: 1.3 }}>{POSTS[0].emoji} {POSTS[0].title}</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{POSTS[0].excerpt}</div>
          <div style={{ marginTop: 16, fontSize: 13, color: '#f59e0b', fontWeight: 600 }}>O'qish → </div>
        </div>
      </Link>

      {/* Posts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {POSTS.slice(1).map(post => (
          <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: '1.25rem',
              height: '100%',
              transition: 'all .15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = post.color + '50'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: post.color + '20', color: post.color }}>{post.category}</span>
                <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 'auto' }}>{post.readTime}</span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.4 }}>{post.emoji} {post.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{post.excerpt.slice(0, 100)}...</div>
              <div style={{ marginTop: 12, fontSize: 12, color: post.color, fontWeight: 600 }}>O'qish →</div>
            </div>
          </Link>
        ))}
      </div>

      {/* CTA */}
      <div style={{ marginTop: 32, background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(139,92,246,0.08))', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 20, padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>⚡</div>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>O'qidingizmi? Endi mashq qiling!</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16 }}>QuizUp da bepul quiz yeching va bilimingizni tekshiring</div>
        <Link href="/quizzes" style={{ display: 'inline-block', padding: '12px 28px', background: '#0ea5e9', color: 'white', borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
          Quizlarni ko'rish →
        </Link>
      </div>
    </div>
  );
}
