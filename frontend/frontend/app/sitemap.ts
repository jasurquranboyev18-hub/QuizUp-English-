import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://quizup.uz';
  const now = new Date();

  const staticPages = [
    { url: base, priority: 1.0, changeFrequency: 'daily' },
    { url: `${base}/quizzes`, priority: 0.9, changeFrequency: 'daily' },
    { url: `${base}/leaderboard`, priority: 0.8, changeFrequency: 'hourly' },
    { url: `${base}/tournament`, priority: 0.8, changeFrequency: 'daily' },
    { url: `${base}/premium`, priority: 0.7, changeFrequency: 'weekly' },
    { url: `${base}/blog`, priority: 0.8, changeFrequency: 'weekly' },
    { url: `${base}/register`, priority: 0.7, changeFrequency: 'monthly' },
    { url: `${base}/login`, priority: 0.5, changeFrequency: 'monthly' },
    { url: `${base}/contact`, priority: 0.6, changeFrequency: 'monthly' },
  ] as MetadataRoute.Sitemap;

  return staticPages.map(p => ({ ...p, lastModified: now }));
}
