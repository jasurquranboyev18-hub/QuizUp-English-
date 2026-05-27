import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Posts data duplicated here for server component
const POSTS = [
  { slug: 'ielts-7-qanday-olaman', title: 'IELTS 7.0 ni qanday olaman — 30 kunlik reja', excerpt: 'IELTS dan 7 ball olish uchun hech narsa kerak emas — faqat to\'g\'ri reja va kundalik mashq.', category: 'IELTS', readTime: '8 daqiqa', date: '2026-05-20', emoji: '🎯', color: '#f59e0b' },
  { slug: 'present-perfect-vs-past-simple', title: 'Present Perfect vs Past Simple — farqini abadiy yodlang', excerpt: 'Ko\'pchilik ingliz tili o\'rganuvchilar bu ikki zamoni aralashtirib yuboradi.', category: 'Grammar', readTime: '5 daqiqa', date: '2026-05-18', emoji: '📝', color: '#0ea5e9' },
  { slug: 'kuniga-10-yangi-soz', title: 'Kuniga 10 ta yangi so\'z yodlashning eng samarali usuli', excerpt: 'Spaced repetition, mnemonika va kontekst — uch usulni birlashtirsangiz, so\'z boyligingiz oyiga 300 ta so\'zga ko\'tariladi.', category: 'Vocabulary', readTime: '6 daqiqa', date: '2026-05-15', emoji: '📚', color: '#8b5cf6' },
  { slug: 'ingliz-tilida-gaplashish-qorquvi', title: 'Ingliz tilida gaplashishdan qo\'rqmang — 5 ta amaliy maslahat', excerpt: 'Speaking imtihonida ko\'pchilik sustkashlik qiladi.', category: 'Speaking', readTime: '7 daqiqa', date: '2026-05-12', emoji: '🎤', color: '#10b981' },
  { slug: 'conditional-sentences-ozbek', title: 'Conditional Sentences — Shartli gaplar o\'zbek tilida', excerpt: 'Zero, First, Second, Third conditional — ularning farqi va qachon ishlatilishi.', category: 'Grammar', readTime: '6 daqiqa', date: '2026-05-10', emoji: '🔀', color: '#0ea5e9' },
  { slug: 'ielts-writing-task-2', title: 'IELTS Writing Task 2 uchun 10 ta muhim ibora', excerpt: 'Examinerlar bu iboralarni ko\'rsalar ball qo\'shadilar.', category: 'IELTS', readTime: '5 daqiqa', date: '2026-05-08', emoji: '✍️', color: '#f59e0b' },
];

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = POSTS.find(p => p.slug === params.slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: 'article' },
  };
}

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }));
}

const CONTENT: Record<string, string> = {
  'ielts-7-qanday-olaman': `
## 🎯 IELTS 7.0 ga tayyorlanish — 30 kunlik reja

IELTS da 7 ball olish uchun ikki narsa kerak: **tizimli mashq** va **to'g'ri strategiya**. Ko'pchilik yillab tayyorlanib ham natija ko'rmaydi — chunki usul noto'g'ri.

### 1-hafta — Zaiflikni aniqlang

Avval mock test yeching (IELTS.org da bepul bor). Natijaga qarab, qaysi bo'lim zaif ekanini bilib oling. Ko'pchilik uchun **Writing** va **Speaking** muammoli bo'ladi.

**Kunlik reja:**
- Ertalab 30 daqiqa — Reading (har kuni 1 ta passage)
- Kechqurun 30 daqiqa — Vocabulary (tematik so'zlar)
- Hafta oxiri — 1 ta to'liq mock test

### 2-hafta — Grammar mustahkamlang

IELTS Writing da grammar muhim. Asosan bu mavzularga e'tibor bering:
- **Passive voice** — akademik yozuvda ko'p ishlatiladi
- **Relative clauses** — which, who, that
- **Conditionals** — especially 2nd and 3rd
- **Cohesive devices** — however, furthermore, in contrast

### 3-hafta — Writing ta'sir etish

Writing Task 2 da examinerlar 4 narsaga qaraydi: Task Achievement, Coherence, Lexical Resource, Grammar. Har biridan kamida 7 olishingiz kerak.

**Namuna struktura:**
- Introduction (2-3 gap) — mavzuni qayta so'zlang, fikringizni ayting
- Body 1 (4-5 gap) — birinchi argument + misol
- Body 2 (4-5 gap) — ikkinchi argument + misol
- Conclusion (2 gap) — xulosa

### 4-hafta — Speaking va Listening

Speaking da asosiy xato — **to'xtab qolish**. Fikr yo'q bo'lsa ham gapiring. Examiner faqat inglizchangizni eshitadi, javobingiz to'g'ri yoki noto'g'riligini emas.

**Amaliy mashq:** Kuniga 10 daqiqa o'z-o'zingiz bilan inglizcha gapiring. Telefonga yozib oling va tinglang.

### Resurslar (barchasi bepul)
- Cambridge IELTS books 1-17 (PDF — Google da toping)
- BBC Learning English (YouTube)
- IELTS Simon (ieltssimom.com)
- **QuizUp English** — har kuni grammar va vocabulary quiz

---

**Eslatma:** 30 kun — minimal vaqt. Agar hozir 5-5.5 ballda bo'lsangiz, 6 oylik reja tuzing.
  `,

  'present-perfect-vs-past-simple': `
## 📝 Present Perfect va Past Simple — bir marta tushunib oling

Bu ikki zamon ingliz tili o'rganuvchilar uchun eng katta muammo. Lekin bitta qoida bor — uni bilsangiz, hech qachon chalkashmaysiz.

### Asosiy farq

**Past Simple** — aniq vaqt bilan bog'liq. Ish tugagan, vaqt ma'lum.

*I visited London **in 2022**.* ✅
*She graduated **yesterday**.* ✅

**Present Perfect** — vaqt aniq emas, lekin hozirgi holatga ta'sir qiladi.

*I **have visited** London.* (Qachon — muhim emas, tajriba bor)
*She **has graduated**.* (Hozir diplomi bor)

### Signal so'zlar

**Past Simple bilan:** yesterday, last week, in 2020, ago, when I was young

**Present Perfect bilan:** ever, never, just, already, yet, recently, since, for

### Amaliy misollar

❌ *Did you ever try sushi?*
✅ ***Have** you **ever tried** sushi?* (Umuman, hayotingizda — ever ishlatilsa Present Perfect)

❌ *I have seen him yesterday.*
✅ *I **saw** him yesterday.* (Yesterday — aniq vaqt, Past Simple)

❌ *She has graduated in 2020.*
✅ *She **graduated** in 2020.* (In 2020 — aniq yil)

### Mashq qiling

QuizUp da "Present Perfect Tenses" quizini yeching — 15 ta savol, har biri tushuntirma bilan.
  `,

  'kuniga-10-yangi-soz': `
## 📚 Kuniga 10 ta so'z yodlash — ilmiy asosda

Ko'pchilik so'zlarni ro'yxat qilib yodlaydi va ertasi kuni unutadi. Bu — noto'g'ri usul. Miya yangi ma'lumotni bir marta eshitib eslab qolmaydi.

### Spaced Repetition — miya uchun eng samarali usul

Yangi so'z ko'rsangiz, uni **6 marta** ko'rishingiz kerak — lekin muayyan oraliq bilan:

1-ko'rish → 10 daqiqadan keyin → 1 kundan keyin → 3 kundan keyin → 1 haftadan keyin → 2 haftadan keyin

Bu usul bilan so'z uzoq muddatga xotiraga o'rnashadi.

### Bepul ilovalar
- **Anki** — spaced repetition uchun eng yaxshi ilova. Bepul. Deck topish uchun ankiweb.net ga kiring.
- **Quizlet** — tayyor so'z to'plamlari, bepul versiya yetarli
- **QuizUp English** — kontekstli so'zlar, quiz formatida

### Mnemonika — tasvirlar orqali yodlash

So'zni ko'rsangiz, uning ma'nosiga mos rasm tasavvur qiling.

Misol: **Ephemeral** (qisqa muddatli) → Tasavvur qiling: gul ochiladi va 1 soatda so'lib qoladi. Ephemeral — shunday.

### Kontekstda o'rganing

Alohida so'z emas, gap ichida o'rganing:

❌ *Benevolent = mehribon*
✅ *The **benevolent** king gave food to all poor people in the kingdom.*

Gap bilan birga yodlagan so'z 3 barobar tez esda qoladi.

### 10 ta so'z uchun kunlik reja

- Ertalab (5 daqiqa) — kechagi 10 ta so'zni tekshiring
- Kunduz (5 daqiqa) — 5 ta yangi so'z + gap o'qing
- Kechqurun (5 daqiqa) — yana 5 ta yangi so'z + Anki karta yasang
- Uxlashdan oldin — barcha 10 ta so'zni bir marta ko'ring

Oyiga 300 ta so'z — yilga 3600 ta. IELTS uchun 7000 ta so'z kerak — 2 yildan kam.
  `,

  'ingliz-tilida-gaplashish-qorquvi': `
## 🎤 Speaking qo'rquvini yengish — 5 ta amaliy usul

Ko'pchilik grammatikani biladi, so'zlarni biladi — lekin gaplasha olmaydi. Bu **language anxiety** — tilni bilish bilan tilda gapirish orasidagi psixologik to'siq.

### Nima uchun qo'rqamiz?

1. Xato qilishdan uyalish
2. Lug'at boyligim yetarli emas degan his
3. Aktsent muammosi

**Haqiqat:** Dunyoda 1.5 milliard kishi inglizcha gapiradi. Ularning 1 milliarddan ko'prog'i — non-native speaker. Xato qilish — oddiy holat.

### 1-usul: Shadowing

YouTube da BBC News yoki TED Talks toping. Gapiruvchi gapirganida siz ham ayni vaqtda aynan shunday gapiring — tovush, ohang, tezlik bilan. Kuniga 10 daqiqa.

### 2-usul: O'z-o'zingiz bilan gapiring

Kulgili eshitiladi — lekin ishlaydi. Oshxonada ovqat pishirayotganda inglizcha tushuntiring: *"Now I'm cutting the onion. It smells strong. I'm going to fry it..."*

### 3-usul: Italki yoki HelloTalk

Italki.com — real ustozlar bilan 30 daqiqalik suhbat, arzon narxda. HelloTalk — til almashuv ilovasi, native speakerlar bilan bepul gaplashish.

### 4-usul: IELTS Speaking banklaridan foydalaning

Google da *"IELTS Speaking Part 2 topics"* deb qidiring. Har kuni 1 ta mavzu oling va 2 daqiqa davomida o'sha mavzuda gapiring. Telefonga yozib oling.

### 5-usul: Xatolarni to'xtating

Gapirganingizda o'rtada to'xtamang va o'zingizni tuzatmang. Oxirigacha gapiring. Examiner sizni to'xtatmaydi — siz ham to'xtamang.

**Maqsad:** Kuniga 10 daqiqa. Bir oydan keyin farqni his qilasiz.
  `,

  'conditional-sentences-ozbek': `
## 🔀 Conditional Sentences — Shartli gaplar

Ingliz tilida 4 xil conditional bor. Ularning har biri turli vaziyat uchun ishlatiladi.

### Zero Conditional — Har doim to'g'ri bo'lgan holat

**Shakl:** If + Present Simple, Present Simple

*If you heat water to 100°C, **it boils**.*
*If it rains, **the ground gets wet**.*

Ilmiy haqiqatlar, qonunlar, odatlar uchun ishlatiladi.

### First Conditional — Haqiqiy ehtimol

**Shakl:** If + Present Simple, will + V1

*If I study hard, **I will pass** the exam.*
*If it rains tomorrow, **I will stay** at home.*

Kelajakda bo'lishi mumkin bo'lgan holatlar uchun.

### Second Conditional — Hayoliy vaziyat

**Shakl:** If + Past Simple, would + V1

*If I **were** rich, I **would travel** the world.*
*If I **had** a car, I **would drive** to work.*

Hozir bo'lmagan yoki bo'lishi qiyin bo'lgan holatlar. **"were"** — barcha shaxslar uchun (was emas!).

### Third Conditional — O'tgan vaqtdagi o'zgarmas holat

**Shakl:** If + Past Perfect, would have + V3

*If I **had studied**, I **would have passed**.*
*If she **hadn't been** late, she **would have caught** the train.*

O'tgan vaqtda boshqacha bo'lishi mumkin bo'lgan holatlar. Hozir o'zgartirib bo'lmaydi.

### Xato qilmaslik uchun

❌ *If I will go...*
✅ *If I go...* (if dan keyin will ishlatilmaydi)

❌ *If I was rich...*
✅ *If I **were** rich...* (2nd conditional da were)

QuizUp da "Conditional Sentences" quizini yeching — 20 ta savol, barchasi tushuntirilgan.
  `,

  'ielts-writing-task-2': `
## ✍️ IELTS Writing Task 2 uchun 10 ta zarur ibora

Examinerlar bu iboralarni ko'rsalar, bandingizga Lexical Resource ballini oshiradilar. Yod oling.

### Fikr bildirish
- *It is widely believed that...* — Ko'pchilik shunday deb hisoblaydi...
- *There is no doubt that...* — Shubhasiz...
- *It can be argued that...* — Shunday deb aytish mumkin...
- *Evidence suggests that...* — Dalillar shuni ko'rsatadi...

### Kontrargumont
- *However, there are those who argue...* — Biroq, ba'zilar shunday deydi...
- *On the other hand,...* — Boshqa tomondan...
- *Despite this,...* — Shunga qaramay...
- *While this may be true,...* — Bu to'g'ri bo'lsa ham...

### Misol keltirish
- *For instance, in many developed countries,...* — Masalan, ko'p rivojlangan mamlakatlarda...
- *A clear example of this can be seen in...* — Buning aniq misolini...da ko'rish mumkin

### Sabab-natija
- *As a result,...* — Natijada...
- *This leads to...* — Bu...ga olib keladi
- *Consequently,...* — Shuning uchun...

### Xulosa
- *In conclusion,...* — Xulosa qilib aytganda...
- *To sum up,...* — Qisqacha aytganda...
- *Taking everything into account,...* — Hamma narsani hisobga olsak...

### Muhim eslatma

Bu iboralarni **o'rinli ishlatish** kerak. Har gapda ishlatmang — natural ko'rinmaydi. Esseyda 5-7 ta bunday ibora yetarli.

Mashq: Kecha QuizUp da "IELTS Basic Preparation" quizini yeching va o'zingizning zaif tomonlaringizni bilib oling.
  `,
};

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = POSTS.find(p => p.slug === params.slug);
  if (!post) notFound();

  const content = CONTENT[params.slug] || '';
  const related = POSTS.filter(p => p.slug !== params.slug && p.category === post.category).slice(0, 2);

  function renderContent(md: string) {
    const lines = md.trim().split('\n');
    const elements: React.ReactNode[] = [];
    let key = 0;

    for (const line of lines) {
      if (line.startsWith('## ')) {
        elements.push(<h2 key={key++} style={{ fontSize: 22, fontWeight: 800, margin: '1.5rem 0 .75rem', lineHeight: 1.3 }}>{line.slice(3)}</h2>);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={key++} style={{ fontSize: 17, fontWeight: 700, margin: '1.25rem 0 .5rem', color: '#0ea5e9' }}>{line.slice(4)}</h3>);
      } else if (line.startsWith('**') && line.endsWith('**') && line.length > 4) {
        elements.push(<p key={key++} style={{ fontWeight: 700, fontSize: 14, margin: '.5rem 0', color: '#f1f5f9' }}>{line.slice(2, -2)}</p>);
      } else if (line.startsWith('- ')) {
        elements.push(<div key={key++} style={{ display: 'flex', gap: 10, margin: '.35rem 0', fontSize: 14, color: '#cbd5e1' }}><span style={{ color: '#0ea5e9', flexShrink: 0 }}>·</span><span dangerouslySetInnerHTML={{ __html: formatInline(line.slice(2)) }} /></div>);
      } else if (line.startsWith('❌') || line.startsWith('✅')) {
        const isGood = line.startsWith('✅');
        elements.push(<div key={key++} style={{ padding: '8px 12px', borderRadius: 8, background: isGood ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', fontSize: 14, margin: '.35rem 0', fontFamily: 'monospace' }} dangerouslySetInnerHTML={{ __html: formatInline(line) }} />);
      } else if (line.startsWith('---')) {
        elements.push(<hr key={key++} style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.08)', margin: '1.5rem 0' }} />);
      } else if (line.trim()) {
        elements.push(<p key={key++} style={{ fontSize: 15, color: '#cbd5e1', lineHeight: 1.8, margin: '.5rem 0' }} dangerouslySetInnerHTML={{ __html: formatInline(line) }} />);
      }
    }
    return elements;
  }

  function formatInline(text: string): string {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#f1f5f9">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
  }

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', maxWidth: 720, margin: '0 auto' }}>
      {/* Back */}
      <Link href="/blog" style={{ fontSize: 13, color: '#0ea5e9', textDecoration: 'none', fontWeight: 600, display: 'inline-block', marginBottom: 24 }}>
        ← Bloga qaytish
      </Link>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: post.color + '20', color: post.color }}>{post.category}</span>
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>⏱ {post.readTime}</span>
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>· {new Date(post.date).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.3, marginBottom: 14 }}>{post.emoji} {post.title}</h1>
        <p style={{ fontSize: 15, color: 'var(--text2)', lineHeight: 1.7 }}>{post.excerpt}</p>
      </div>

      <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', marginBottom: '2rem' }} />

      {/* Content */}
      <article>{renderContent(content)}</article>

      {/* CTA */}
      <div style={{ marginTop: 40, background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(139,92,246,0.08))', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 20, padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: 20, marginBottom: 8 }}>⚡</div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Bilimingizni sinab ko'ring!</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16 }}>QuizUp da {post.category} quizini yeching va ball to'plang</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/quizzes" style={{ padding: '10px 24px', background: '#0ea5e9', color: 'white', borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: 13 }}>
            Quiz boshlash →
          </Link>
          <Link href="/register" style={{ padding: '10px 24px', background: 'rgba(14,165,233,0.12)', color: '#0ea5e9', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: 13 }}>
            Bepul ro'yxatdan o'tish
          </Link>
        </div>
      </div>

      {/* Author */}
      <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 14, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '1rem 1.25rem' }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'white', flexShrink: 0 }}>J</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Jasur Quranboyev</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>QuizUp English asoschisi · <a href="https://t.me/quranboyev_08" target="_blank" style={{ color: '#0ea5e9', textDecoration: 'none' }}>@quranboyev_08</a></div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📖 O'xshash maqolalar</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {related.map(r => (
              <Link key={r.slug} href={`/blog/${r.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '1rem' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, lineHeight: 1.4 }}>{r.emoji} {r.title}</div>
                  <div style={{ fontSize: 11, color: '#0ea5e9', fontWeight: 600 }}>{r.readTime} →</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
