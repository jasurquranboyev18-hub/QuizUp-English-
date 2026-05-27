// types/index.ts

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  xp: number;
  level: number;
  total_score: number;
  streak: number;
  created_at: string;
  badges?: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  category: 'GRAMMAR' | 'VOCABULARY' | 'READING' | 'IELTS_BASIC';
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  time_limit?: number;
  xp_reward: number;
  is_daily: number;
  is_active: number;
  question_count?: number;
  attempt_count?: number;
  questions?: Question[];
}

export interface Question {
  id: string;
  text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer?: string; // only in admin
  explanation?: string;
  sort_order: number;
}

export interface AnswerDetail {
  questionId: string;
  questionText: string;
  selected: string;
  correct: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface SubmitResult {
  resultId: string;
  score: number;
  correct: number;
  wrong: number;
  total: number;
  percentage: number;
  xpEarned: number;
  newXp: number;
  newLevel: number;
  levelUp: boolean;
  levelProgress: number;
  rank: number;
  newBadges: string[];
  answers: AnswerDetail[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  level: number;
  total_score?: number;
  daily_score?: number;
  xp?: number;
  streak?: number;
  badge_icons?: string[];
  rank: number;
  isMe?: boolean;
}

export interface QuizSession {
  quizId: string;
  questions: Question[];
  currentIdx: number;
  answers: AnswerDetail[];
  startTime: number;
  feedback: { isCorrect: boolean; correctAnswer: string; explanation?: string } | null;
  hasAnswered: boolean;
  adCounter: number;
}
