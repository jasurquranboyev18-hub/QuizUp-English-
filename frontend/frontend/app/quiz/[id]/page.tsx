'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { quizzesApi, resultsApi, API_URL } from '@/lib/api';
import { useQuizStore } from '@/store/quizStore';
import { useAuthStore } from '@/store/authStore';
import { useSound } from '@/store/soundStore';
import SoundToggle from '@/components/SoundToggle';
import { AdBanner, Btn, LoadingScreen } from '@/components/ui';
import type { Quiz, AnswerDetail, SubmitResult } from '@/types';

const OPTIONS = [
  { letter: 'A', key: 'option_a' },
  { letter: 'B', key: 'option_b' },
  { letter: 'C', key: 'option_c' },
  { letter: 'D', key: 'option_d' },
] as const;

// ── Timer ─────────────────────────────────────────────────────────────────────
function Timer({ total, onExpire }: { total: number; onExpire: () => void }) {
  const [rem, setRem] = useState(total);
  useEffect(() => {
    if (rem <= 0) { onExpire(); return; }
    const t = setTimeout(() => setRem((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [rem]);
  const m = Math.floor(rem / 60), s = rem % 60;
  const low = rem <= 30;
  return (
    <div className={clsx(
      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-mono font-bold transition-all',
      low ? 'border-red-500/50 bg-red-500/10 text-red-400 animate-pulse-ring' : 'border-[var(--border)] bg-[var(--bg3)] text-gray-300',
    )}>
      ⏱ {m}:{String(s).padStart(2, '0')}
    </div>
  );
}

// ── Result Screen ─────────────────────────────────────────────────────────────
function ResultScreen({ result, quiz }: { result: SubmitResult; quiz: Quiz }) {
  const router = useRouter();
  const { patchUser } = useAuthStore();
  const { resetQuiz } = useQuizStore();
  const { play } = useSound();

  useEffect(() => {
    patchUser({ xp: result.newXp, level: result.newLevel, total_score: result.newXp });
    if (result.levelUp) play('levelup');
    else if (result.newBadges.length > 0) play('badge');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = result.percentage;
  const grade = pct >= 90 ? { label: 'Excellent!', emoji: '🏆', color: 'text-amber-400' }
    : pct >= 70 ? { label: 'Great Job!', emoji: '🎯', color: 'text-sky-400' }
    : pct >= 50 ? { label: 'Good Effort', emoji: '💪', color: 'text-blue-400' }
    : { label: 'Keep Trying', emoji: '📚', color: 'text-gray-400' };

  const circum = 2 * Math.PI * 52;
  const ringColor = pct >= 70 ? '#10b981' : pct >= 50 ? '#0ea5e9' : '#ef4444';
  const mins = Math.floor((result as any).timeTaken / 60 || 0);
  const secs = ((result as any).timeTaken || 0) % 60;

  function retry() { resetQuiz(); router.push(`/quiz/${quiz.id}`); }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        {result.levelUp && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3 mb-4 animate-pop">
            <span className="text-2xl">⬆️</span>
            <div><p className="font-bold text-amber-400">Level Up!</p><p className="text-sm text-gray-300">You are now Level {result.newLevel}!</p></div>
          </div>
        )}
        {result.newBadges.length > 0 && (
          <div className="bg-violet-500/10 border border-violet-500/30 rounded-2xl p-4 mb-4 animate-pop">
            <p className="font-semibold text-violet-300 mb-1">🎖 New Badges!</p>
            <div className="flex gap-2 flex-wrap">
              {result.newBadges.map((b) => (
                <span key={b} className="bg-violet-500/20 text-violet-300 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {b.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-3xl p-8 text-center mb-4">
          <div className="text-5xl mb-3">{grade.emoji}</div>
          <h1 className={clsx('text-3xl font-bold mb-1', grade.color)}>{grade.label}</h1>
          <p className="text-gray-400 text-sm mb-6">{quiz.title}</p>

          {/* Ring */}
          <div className="relative w-36 h-36 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="52" fill="none" stroke="var(--bg3)" strokeWidth="12" />
              <circle cx="70" cy="70" r="52" fill="none" stroke={ringColor} strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circum}
                strokeDashoffset={circum - (circum * pct / 100)}
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">{pct}%</span>
              <span className="text-xs text-gray-400">score</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
              <div className="text-2xl font-bold text-emerald-400">{result.correct}</div>
              <div className="text-xs text-gray-400">Correct</div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <div className="text-2xl font-bold text-red-400">{result.wrong}</div>
              <div className="text-xs text-gray-400">Wrong</div>
            </div>
            <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3">
              <div className="text-2xl font-bold text-sky-400">{result.total}</div>
              <div className="text-xs text-gray-400">Total</div>
            </div>
          </div>

          <div className="flex justify-center gap-8 pt-4 border-t border-[var(--border)]">
            <div className="text-center"><div className="font-bold text-violet-400">+{result.xpEarned} XP</div><div className="text-xs text-gray-500">earned</div></div>
            {(result as any).timeTaken && <div className="text-center"><div className="font-bold text-gray-300">{mins}:{String(secs).padStart(2,'0')}</div><div className="text-xs text-gray-500">time</div></div>}
            <div className="text-center"><div className="font-bold text-amber-400">#{result.rank}</div><div className="text-xs text-gray-500">rank</div></div>
          </div>
        </div>

        <AdBanner slot="result-page" className="mb-4" />

        {/* Answer review */}
        <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-2xl p-5 mb-4">
          <h3 className="font-bold mb-4">Answer Review</h3>
          <div className="space-y-2">
            {result.answers.map((a, i) => (
              <div key={i} className={clsx('flex items-start gap-3 p-3 rounded-xl', a.isCorrect ? 'bg-emerald-500/8' : 'bg-red-500/6')}>
                <span className="text-lg flex-shrink-0">{a.isCorrect ? '✅' : '❌'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 leading-snug">{a.questionText}</p>
                  {!a.isCorrect && (
                    <p className="text-xs text-gray-400 mt-1">
                      <span className="text-emerald-400 font-semibold">Correct: {a.correct}</span>
                      {a.explanation && ` — ${a.explanation}`}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Btn variant="ghost" onClick={() => { resetQuiz(); router.push('/'); }}>🏠 Home</Btn>
          <Btn onClick={retry}>🔄 Retry</Btn>
          <Btn variant="ghost" onClick={() => router.push('/leaderboard')} className="border-violet-500/30 text-violet-400 hover:border-violet-500">🏆 Ranks</Btn>
        </div>
      </div>
    </div>
  );
}

// ── Main Quiz Page ────────────────────────────────────────────────────────────
export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { session, startQuiz, recordAnswer, goNext, resetQuiz, addQuestions } = useQuizStore();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [showAd, setShowAd] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const startTimeRef = useRef(Date.now());
  const { play } = useSound();

  useEffect(() => {
    loadQuiz();
    return () => resetQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadQuiz() {
    try {
      const res = id === 'daily' ? await quizzesApi.daily() : await quizzesApi.get(id);
      const data: Quiz = res.data;
      if (!data.questions?.length) { toast.error('This quiz has no questions'); router.push('/quizzes'); return; }
      setQuiz(data);
      startQuiz(data.id, data.questions);
      startTimeRef.current = Date.now();
    } catch {
      toast.error('Failed to load quiz');
      router.push('/quizzes');
    } finally { setLoading(false); }
  }

  async function handleSelect(letter: string) {
    if (!session || session.hasAnswered || checking) return;
    setChecking(true);
    const q = session.questions[session.currentIdx];
    try {
      const { data } = await quizzesApi.checkAnswer(q.id, letter);
      const answerDetail: AnswerDetail = {
        questionId: q.id,
        questionText: q.text,
        selected: letter,
        correct: data.correctAnswer,
        isCorrect: data.isCorrect,
        explanation: data.explanation,
      };
      recordAnswer(answerDetail, { isCorrect: data.isCorrect, correctAnswer: data.correctAnswer, explanation: data.explanation });
      // Play sound feedback
      play(data.isCorrect ? 'correct' : 'wrong');
    } catch { toast.error('Error checking answer'); }
    finally { setChecking(false); }
  }

  async function handleNext() {
    if (!session || !quiz) return;
    const isLast = session.currentIdx === session.questions.length - 1;
    if (isLast) {
      await finish();
      return;
    }
    // Show ad every 3 questions
    if ((session.adCounter + 1) % 3 === 0) {
      setShowAd(true);
      setTimeout(() => { setShowAd(false); goNext(); }, 2500);
    } else {
      goNext();
    }
  }

  async function handleGenerateMore() {
    if (!quiz) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`${API_URL}/quizzes/${quiz.id}/generate-more`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}` },
        body: JSON.stringify({ count: 5 }),
      });
      const data = await res.json();
      if (data.generated > 0) {
        // Yangi savollarni yuklash
        const fresh = await quizzesApi.get(quiz.id);
        const newQs = fresh.data.questions.slice(session!.questions.length);
        addQuestions(newQs);
        toast.success(`✨ ${data.generated} ta yangi savol qo'shildi!`);
      } else {
        toast.error('AI sozlanmagan. ANTHROPIC_API_KEY kerak.');
      }
    } catch {
      toast.error('Yangi savollar yuklashda xato');
    } finally { setLoadingMore(false); }
  }

  async function finish() {
    if (!session || !quiz) return;
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    try {
      const { data } = await resultsApi.submit({
        quizId: quiz.id,
        answers: session.answers.map((a) => ({ questionId: a.questionId, selected: a.selected })),
        timeTaken,
      });
      setSubmitResult({ ...data, timeTaken } as any);
      play('complete');
    } catch { toast.error('Failed to submit quiz'); }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingScreen text="Loading quiz..." /></div>;
  if (submitResult && quiz) return <ResultScreen result={submitResult} quiz={quiz} />;
  if (!session || !quiz) return null;

  if (showAd) return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <p className="text-xs text-gray-400 uppercase tracking-widest mb-4">Short break</p>
      <AdBanner slot="between-questions" className="w-full max-w-sm" vertical />
      <p className="text-xs text-gray-500 mt-3">Continuing in a moment…</p>
    </div>
  );

  const q = session.questions[session.currentIdx];
  const progress = Math.round((session.currentIdx / session.questions.length) * 100);
  const isLast = session.currentIdx === session.questions.length - 1;
  const feedback = session.feedback;
  const DIFF_COLORS: Record<string, string> = { BEGINNER: 'text-emerald-400', INTERMEDIATE: 'text-amber-400', ADVANCED: 'text-red-400' };

  function optionClass(letter: string) {
    if (!session || !session.hasAnswered) return 'border-[var(--border)] bg-[var(--bg3)] hover:border-sky-500 hover:bg-sky-500/8 cursor-pointer';
    if (!feedback) return 'border-[var(--border)] bg-[var(--bg3)] opacity-50';
    if (letter === feedback.correctAnswer) return 'border-emerald-500 bg-emerald-500/12 text-emerald-300 animate-pop';
    if (session && letter === session.answers[session.answers.length - 1]?.selected && !feedback.isCorrect) return 'border-red-500 bg-red-500/10 text-red-300 animate-shake';
    return 'border-[var(--border)] bg-[var(--bg3)] opacity-40';
  }

  return (
    <div className="min-h-screen">
      {/* Minimal header */}
      <div className="bg-[var(--bg2)] border-b border-[var(--border)] px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => { resetQuiz(); router.push('/quizzes'); }} className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Exit
          </button>
          <div className="flex items-center gap-3">
            <SoundToggle />
            {quiz.time_limit && <Timer total={quiz.time_limit} onExpire={finish} />}
            <span className="text-sm text-emerald-400 font-semibold">
              ✓ {session.answers.filter((a) => a.isCorrect).length} correct
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Progress */}
        <div className="flex justify-between text-sm text-gray-400 mb-2">
          <span>Question {session.currentIdx + 1} of {session.questions.length}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full h-2 bg-[var(--bg3)] rounded-full mb-6 overflow-hidden">
          <div className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-violet-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Category tags */}
        <div className="flex gap-2 mb-4">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[var(--bg3)] border border-[var(--border)] text-gray-300">
            {quiz.category.replace('_', ' ')}
          </span>
          <span className={clsx('text-xs font-semibold px-3 py-1 rounded-full', DIFF_COLORS[quiz.difficulty])}>
            {quiz.difficulty}
          </span>
        </div>

        {/* Question */}
        <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-2xl p-6 mb-4 animate-fadeup">
          <h2 className="text-lg font-semibold leading-relaxed mb-6">{q.text}</h2>

          <div className="space-y-3">
            {OPTIONS.map(({ letter, key }) => {
              const text = (q as any)[key] as string;
              if (!text) return null;
              const answered = session.hasAnswered;
              const isCorrect = feedback?.correctAnswer === letter;
              const isWrong = answered && session.answers[session.answers.length - 1]?.selected === letter && !feedback?.isCorrect;
              return (
                <div
                  key={letter}
                  onClick={() => handleSelect(letter)}
                  className={clsx(
                    'flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                    optionClass(letter),
                    checking && !answered && 'opacity-60 pointer-events-none',
                  )}
                >
                  <div className={clsx(
                    'w-9 h-9 rounded-lg border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all',
                    answered && isCorrect ? 'bg-emerald-500 border-emerald-500 text-white' :
                    answered && isWrong ? 'bg-red-500 border-red-500 text-white' : 'border-current',
                  )}>
                    {answered && isCorrect ? '✓' : answered && isWrong ? '✗' : letter}
                  </div>
                  <span className="font-medium text-sm flex-1">{text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Feedback */}
        {session.hasAnswered && feedback && (
          <div className={clsx(
            'border-2 rounded-xl p-4 mb-4 animate-fadeup',
            feedback.isCorrect
              ? 'border-emerald-500/40 bg-emerald-500/8 text-emerald-300'
              : 'border-red-500/40 bg-red-500/6',
          )}>
            <p className="font-bold mb-1">{feedback.isCorrect ? '✅ Correct! Well done!' : '❌ Incorrect'}</p>
            {!feedback.isCorrect && feedback.explanation && (
              <p className="text-sm text-gray-300">{feedback.explanation}</p>
            )}
          </div>
        )}

        {/* Next button */}
        {session.hasAnswered && (
          <div className="animate-fadeup space-y-3">
            {/* Oxirgi savolda — yangi savollar taklif */}
            {isLast && (
              <div className="flex items-center gap-3 p-4 bg-violet-500/8 border border-violet-500/20 rounded-2xl">
                <span className="text-2xl">✨</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-violet-300">Bu oxirgi savol edi!</p>
                  <p className="text-xs text-gray-400 mt-0.5">AI yordamida 5 ta yangi savol qo'shing yoki quizni yakunlang</p>
                </div>
                <Btn
                  variant="accent"
                  size="sm"
                  loading={loadingMore}
                  onClick={handleGenerateMore}
                >
                  +5 savol
                </Btn>
              </div>
            )}
            <Btn onClick={handleNext} className="w-full" size="lg">
              {isLast ? '🏁 Quizni yakunlash' : 'Keyingi savol →'}
            </Btn>
          </div>
        )}
      </main>
    </div>
  );
}
