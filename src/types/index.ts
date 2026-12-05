export type EntityId = string;
export type Role = 'student' | 'teacher' | 'admin';
export type Level = 'elementary' | 'middle' | 'high';

// Hearts, coins and XP, as the server works them out (hearts that have come back by now are already counted).
export interface PlayerStats {
  hearts: number;
  maxHearts: number;
  nextHeartAt: string | null;
  coins: number;
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpToNextLevel: number;
  xpPerLevel: number;
}

export interface AppUser {
  id: EntityId;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  onboarded: boolean; // false until the welcome form has been filled in
  schoolLevel: Level | null;
  stats: PlayerStats;
}

export interface OnboardingInput {
  name: string;
  userType: 'student' | 'teacher';
  schoolLevel: Level | null;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface SignUpInput extends Credentials {
  name: string;
}

export interface ApiResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PlayQuestion {
  id: EntityId;
  text: string;
  choices: string[];
}

// Only teachers and admins (who manage a quiz) receive answerIndex. Players never do.
export interface Question extends PlayQuestion {
  answerIndex: number;
}

export interface QuizInput {
  title: string;
  level: Level;
  subjectName: string;
  year: number;
  isPublic: boolean;
  questions: Question[];
}

export interface Quiz {
  id: EntityId;
  code: string;
  title: string;
  level: Level;
  subjectName: string;
  year: number;
  isPublic: boolean;
  official: boolean; // made by the BijakKidz team, so guests can play it
  questionCount: number;
  questions: PlayQuestion[]; // empty in lists
  createdBy: EntityId;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attempt {
  id: EntityId;
  quizId: EntityId;
  quizTitle: string;
  level: Level;
  subjectName: string;
  year: number;
  userId: EntityId;
  status: 'completed' | 'failed';
  correct: number;
  total: number;
  points: number; // XP earned in that session
  coins: number;
  heartsLost: number;
  takenAt: string;
}

export interface Scorecard {
  status: 'completed' | 'failed';
  total: number;
  answered: number;
  correct: number;
  accuracy: number;
  heartsLost: number;
  heartsLeft: number;
  xpEarned: number;
  coinsEarned: number;
  breakdown: { label: string; xp: number; coins: number }[];
  saved: boolean; // false for guests
  player: PlayerStats | null; // totals after this session (logged-in players only)
}

export interface AnswerResult {
  correct: boolean;
  correctIndex: number;
  answered: number;
  total: number;
  heartsLeft: number;
  maxHearts: number;
  nextHeartAt: string | null;
  status: 'active' | 'completed' | 'failed';
  scorecard: Scorecard | null;
}

// What a teacher sees about one of their own quizzes.
export interface QuestionResult {
  id: EntityId;
  text: string;
  choices: string[];
  answerIndex: number;
  counts: number[]; // how many students picked A, B, C, D
  answered: number;
  correctCount: number;
}

export interface RankedStudent {
  rank: number;
  userId: EntityId;
  name: string;
  email: string;
  correct: number;
  total: number;
  accuracy: number;
  answered: number;
  heartsLost: number;
  status: 'completed' | 'failed';
  attempts: number;
  finishedAt: string | null;
}

export interface QuizResults {
  quiz: { id: EntityId; title: string; level: Level; subjectName: string; year: number; questionCount: number };
  participants: number;
  averageCorrect: number;
  skippedOldVersions: number;
  questions: QuestionResult[];
  ranking: RankedStudent[];
}
