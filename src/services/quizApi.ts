import type { ApiResult, AppUser, EntityId, Quiz, QuizInput, QuizResults } from '@/types';
import { request } from './http';

// Mirrors the rule the API enforces: teachers manage their own quizzes, admins manage all.
export function canManage(user: AppUser | null, quiz: Quiz): boolean {
  if (!user) return false;
  return user.role === 'admin' || (user.role === 'teacher' && quiz.createdBy === user.id);
}

export function isStaff(user: AppUser | null): boolean {
  return user?.role === 'teacher' || user?.role === 'admin';
}

export type OpenResult =
  | { status: 'ok'; quiz: Quiz }
  | { status: 'needs-login' | 'needs-code' | 'not-found' | 'error'; message: string };

export const quizApi = {
  // Returns the error text too, so a page can say "cannot reach the server" instead of "no quizzes".
  async listPublic(): Promise<{ quizzes: Quiz[]; error: string | null }> {
    const result = await request<Quiz[]>('GET', '/api/quizzes/public');
    return result.success ? { quizzes: result.data ?? [], error: null } : { quizzes: [], error: result.message };
  },

  // Teachers get their own quizzes, admins get all of them.
  async listMine(): Promise<Quiz[]> {
    return (await request<Quiz[]>('GET', '/api/quizzes/mine')).data ?? [];
  },

  async getByCode(code: string): Promise<ApiResult<Quiz>> {
    const result = await request<Quiz>('GET', `/api/quizzes/code/${encodeURIComponent(code.trim().toUpperCase())}`);
    return result.status === 404
      ? { success: false, message: 'We could not find a quiz with that code. Check it with your teacher.' }
      : result;
  },

  async open(id: EntityId, code?: string | null): Promise<OpenResult> {
    const query = code ? `?code=${encodeURIComponent(code)}` : '';
    const result = await request<Quiz>('GET', `/api/quizzes/${encodeURIComponent(id)}${query}`);
    if (result.success && result.data) return { status: 'ok', quiz: result.data };
    if (result.status === 401) return { status: 'needs-login', message: result.message };
    if (result.status === 403) return { status: 'needs-code', message: result.message };
    if (result.status === 404) return { status: 'not-found', message: result.message };
    return { status: 'error', message: result.message };
  },

  // Teacher/admin only: answer counts per question and the student ranking.
  results: (id: EntityId) => request<QuizResults>('GET', `/api/quizzes/${encodeURIComponent(id)}/results`),

  create: (input: QuizInput) => request<Quiz>('POST', '/api/quizzes', input),
  update: (id: EntityId, input: QuizInput) => request<Quiz>('PUT', `/api/quizzes/${encodeURIComponent(id)}`, input),
  remove: (id: EntityId) => request<null>('DELETE', `/api/quizzes/${encodeURIComponent(id)}`),
};
