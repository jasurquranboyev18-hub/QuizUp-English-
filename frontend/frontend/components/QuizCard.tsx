import Link from 'next/link';
import { clsx } from 'clsx';
import { Quiz } from '@/types';
import { DiffBadge } from './ui';

const CAT_CONFIG: Record<string, { emoji: string; bg: string }> = {
  GRAMMAR:    { emoji: '📝', bg: 'bg-blue-500/20 text-blue-400' },
  VOCABULARY: { emoji: '📚', bg: 'bg-violet-500/20 text-violet-400' },
  READING:    { emoji: '👁️', bg: 'bg-emerald-500/20 text-emerald-400' },
  IELTS_BASIC:{ emoji: '🎓', bg: 'bg-amber-500/20 text-amber-400' },
};

export default function QuizCard({ quiz }: { quiz: Quiz }) {
  const cat = CAT_CONFIG[quiz.category] || { emoji: '❓', bg: 'bg-gray-500/20 text-gray-400' };
  const mins = quiz.time_limit ? Math.round(quiz.time_limit / 60) + 'm' : '—';

  return (
    <Link href={`/quiz/${quiz.id}`}>
      <div className="group bg-[var(--bg2)] border-2 border-transparent hover:border-[var(--brand)] rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.02] hover:bg-[var(--brand)]/5">
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3', cat.bg)}>
          {cat.emoji}
        </div>
        <h3 className="font-bold text-base mb-1 group-hover:text-[var(--brand)] transition-colors leading-tight">
          {quiz.title}
        </h3>
        {quiz.description && (
          <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{quiz.description}</p>
        )}
        <div className="flex items-center justify-between">
          <DiffBadge diff={quiz.difficulty} />
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>{quiz.question_count || 0}Q</span>
            <span>+{quiz.xp_reward}XP</span>
            <span>⏱{mins}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
