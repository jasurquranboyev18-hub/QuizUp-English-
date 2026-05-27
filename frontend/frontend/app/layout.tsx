import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Toaster } from 'react-hot-toast';
import RtlProvider from '@/components/RtlProvider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'QuizUp English — Ingliz tilini o\'rgan | Bepul Online Quizlar',
    template: '%s | QuizUp English',
  },
  description: 'QuizUp English — O\'zbek, Rus va boshqa tillar uchun ingliz tili quizlari. Grammar, Vocabulary, Reading, IELTS. Bepul ro\'yxatdan o\'ting va hoziroq boshlang!',
  keywords: [
    'ingliz tili o\'rganish', 'english quiz', 'IELTS preparation', 'english grammar uzbek',
    'ingliz tili grammatika', 'vocabulary quiz', 'ingliz tili kursi bepul',
    'english online uzbekistan', 'QuizUp', 'ingliz tili test',
  ],
  authors: [{ name: 'Jasur Quranboyev', url: 'https://t.me/quranboyev_08' }],
  creator: 'Jasur Quranboyev',
  publisher: 'QuizUp English',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://quizup.uz'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'uz_UZ',
    url: 'https://quizup.uz',
    siteName: 'QuizUp English',
    title: 'QuizUp English — Ingliz tilini o\'rgan',
    description: 'Gamified quizlar, AI savollar, leaderboard va sertifikat. 10 ta tilda interfeys!',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'QuizUp English' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QuizUp English',
    description: 'Ingliz tilini o\'rgan — bepul, qiziqarli, samarali!',
    images: ['/og-image.svg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || '',
  },
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'QuizUp' },
  other: { 'mobile-web-app-capable': 'yes' },
};

export const viewport: Viewport = {
  themeColor: '#0ea5e9',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        {/* Structured data — Google uchun */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'QuizUp English',
              url: 'https://quizup.uz',
              description: 'Ingliz tili o\'rganish uchun online quiz platforma',
              author: { '@type': 'Person', name: 'Jasur Quranboyev' },
              potentialAction: {
                '@type': 'SearchAction',
                target: 'https://quizup.uz/quizzes?q={search_term_string}',
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      </head>
      <body className="bg-[#0a0a0f] text-white antialiased min-h-screen" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {/* Skip to main content — keyboard accessibility */}
        <a
          href="#main-content"
          className="skip-link"
        >
          Asosiy mazmunga o'tish
        </a>
        <RtlProvider />
        <main role="main" id="main-content">
          {children}
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a26',
              color: '#f0f0f5',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              fontSize: '14px',
            },
          }}
        />
        {process.env.NEXT_PUBLIC_ADSENSE_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
