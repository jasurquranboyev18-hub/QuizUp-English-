'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import QuizCard from '@/components/QuizCard';
import { AdBanner, LoadingScreen, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { quizzesApi } from '@/lib/api';
import type { Quiz } from '@/types';
import { clsx } from 'clsx';

const CATS = ['GRAMMAR', 'VOCABULARY', 'READING', 'IELTS_BASIC'];
const DIFFS = ['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const CAT_META: Record<string, { emoji: string; label: string; desc: string }> = {
  GRAMMAR:     { emoji: '📝', label: 'Grammar',    desc: 'Tenses, articles, structure' },
  VOCABULARY:  { emoji: '📚', label: 'Vocabulary', desc: 'Synonyms, antonyms, meanings' },
  READING:     { emoji: '👁️', label: 'Reading',    desc: 'Comprehension & inference' },
  IELTS_BASIC: { emoji: '🎓', label: 'IELTS Basic',desc: 'Exam preparation' },
};

export default function QuizzesPage() {
  const { isAuth } = useAuthStore();
  const router = useRouter();
  const [all, setAll] = useState<Quiz[]>([]);
  const [cat, setCat] = useState('ALL');
  const [diff, setDiff] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) { router.replace('/login'); return; }
    quizzesApi.list().then((r) => setAll(r.data)).finally(() => setLoading(false));
  }, [isAuth]);

  const filtered = all.filter((q) => {
    if (cat !== 'ALL' && q.category !== cat) return false;
    if (diff !== 'ALL' && q.difficulty !== diff) return false;
    if (search && !q.title.toLowerCase().includes(search.toLowerCase())
      && !(q.description || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">All <span className="text-gradient">Quizzes</span></h1>
          <p className="text-gray-400">Choose your category and start learning</p>
        </div>

        {/* Category cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {CATS.map((k) => {
            const count = all.filter((q) => q.category === k).length;
            return (
              <button key={k}
                onClick={() => setCat(cat === k ? 'ALL' : k)}
                className={clsx(
                  'bg-[var(--bg2)] border-2 rounded-2xl p-4 text-left transition-all hover:scale-[1.02]',
                  cat === k ? 'border-sky-500 bg-sky-500/8' : 'border-transparent hover:border-[var(--border)]',
                )}
              >
                <div className="text-2xl mb-2">{CAT_META[k].emoji}</div>
                <div className="font-semibold text-sm">{CAT_META[k].label}</div>
                <div className="text-xs text-gray-400">{count} quizzes</div>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text" placeholder="🔍 Search quizzes..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Quizlarni qidirish"
            className="flex-1 bg-[var(--bg3)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-sky-500 text-sm"
          />
          <div className="flex gap-1 p-1 bg-[var(--bg2)] border border-[var(--border)] rounded-xl">
            {DIFFS.map((d) => (
              <button key={d} onClick={() => setDiff(d)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                  diff === d ? 'bg-sky-500 text-white' : 'text-gray-400 hover:text-white',
                )}
              >
                {d === 'ALL' ? 'All' : d[0] + d.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-4">Showing {filtered.length} of {all.length} quizzes</p>

        {loading ? <LoadingScreen /> : filtered.length === 0 ? (
          <EmptyState icon="🔍" title="No quizzes found" desc="Try adjusting your filters" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((q) => <QuizCard key={q.id} quiz={q} />)}
          </div>
        )}

        <AdBanner slot="quizzes-bottom" className="mt-8" />
      </main>
    </div>
  );
}
