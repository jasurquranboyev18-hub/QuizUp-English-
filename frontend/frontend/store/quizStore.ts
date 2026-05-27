import { create } from 'zustand';
import { AnswerDetail, Question, QuizSession } from '@/types';

interface QuizState {
  session: QuizSession | null;
  startQuiz: (quizId: string, questions: Question[]) => void;
  recordAnswer: (a: AnswerDetail, feedback: QuizSession['feedback']) => void;
  goNext: () => void;
  endQuiz: () => void;
  resetQuiz: () => void;
  addQuestions: (questions: Question[]) => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  session: null,

  startQuiz: (quizId, questions) =>
    set({
      session: {
        quizId, questions,
        currentIdx: 0, answers: [],
        startTime: Date.now(),
        feedback: null, hasAnswered: false, adCounter: 0,
      },
    }),

  recordAnswer: (a, feedback) =>
    set((s) => s.session
      ? { session: { ...s.session, answers: [...s.session.answers, a], feedback, hasAnswered: true } }
      : s
    ),

  goNext: () =>
    set((s) => s.session
      ? { session: { ...s.session, currentIdx: s.session.currentIdx + 1, feedback: null, hasAnswered: false, adCounter: s.session.adCounter + 1 } }
      : s
    ),

  endQuiz: () => set((s) => s.session ? { session: { ...s.session, hasAnswered: true } } : s),

  resetQuiz: () => set({ session: null }),

  addQuestions: (newQuestions) =>
    set((s) => s.session
      ? { session: { ...s.session, questions: [...s.session.questions, ...newQuestions] } }
      : s
    ),
}));
