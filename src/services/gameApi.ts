import type { AnswerResult, ApiResult, PlayerStats, Quiz } from '@/types';
import { request } from './http';

export interface StartedSession {
  sessionId: string;
  quiz: Quiz;
  hearts: number;
  maxHearts: number;
  nextHeartAt: string | null;
}

// Hearts, XP and coins are all decided by the server. The browser only sends which choice was picked.
export const gameApi = {
  // Logged-in players: a saved session. Fails with status 409 and data.nextHeartAt when there are no hearts.
  start: (quizId: string, code?: string | null) =>
    request<StartedSession>('POST', '/api/sessions', { quizId, code: code || undefined }),

  answer: (sessionId: string, questionId: string, choice: number) =>
    request<AnswerResult>('POST', `/api/sessions/${encodeURIComponent(sessionId)}/answer`, { questionId, choice }),

  // Guests: 5 hearts for this one play-through, nothing is saved. The picks so far are replayed on the server.
  guestAnswer: (quizId: string, choices: number[]) =>
    request<AnswerResult>('POST', '/api/play/guest/answer', { quizId, choices }),
};

export type OutOfHearts = Pick<PlayerStats, 'hearts' | 'maxHearts' | 'nextHeartAt'>;
export type StartResult = ApiResult<StartedSession> & { status: number };
