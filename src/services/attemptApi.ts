import type { Attempt, Level } from '@/types';
import { request } from './http';

export const attemptApi = {
  // History only. Attempts are written by the server when a play session ends.
  async listMine(): Promise<Attempt[]> {
    return (await request<Attempt[]>('GET', '/api/attempts/mine')).data ?? [];
  },
};

export interface SubjectProgress {
  key: string;
  level: Level;
  year: number;
  subjectName: string;
  quizzesDone: number;
  points: number;
  percent: number;
}

export interface Summary {
  totalPoints: number;
  quizzesDone: number;
  accuracy: number;
  subjects: SubjectProgress[];
}

// Progress shows the best attempt of each quiz. (XP and coins themselves are stored on the player's profile.)
export function summarize(attempts: Attempt[]): Summary {
  const best = new Map<string, Attempt>();
  for (const a of attempts) {
    const prev = best.get(a.quizId);
    if (!prev || a.points > prev.points) best.set(a.quizId, a);
  }
  const bests = [...best.values()];
  const totalCorrect = bests.reduce((s, a) => s + a.correct, 0);
  const totalQuestions = bests.reduce((s, a) => s + a.total, 0);

  const groups = new Map<string, Attempt[]>();
  for (const a of bests) {
    const key = `${a.level}|${a.year}|${a.subjectName}`;
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }
  const subjects = [...groups.entries()]
    .map(([key, list]) => ({
      key, level: list[0].level, year: list[0].year, subjectName: list[0].subjectName, quizzesDone: list.length,
      points: list.reduce((s, a) => s + a.points, 0),
      percent: Math.round((list.reduce((s, a) => s + a.correct, 0) / Math.max(1, list.reduce((s, a) => s + a.total, 0))) * 100),
    }))
    .sort((a, b) => a.level.localeCompare(b.level) || a.year - b.year || a.subjectName.localeCompare(b.subjectName));

  return {
    totalPoints: bests.reduce((s, a) => s + a.points, 0),
    quizzesDone: bests.length,
    accuracy: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    subjects,
  };
}
