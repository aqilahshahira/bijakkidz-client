'use client';

import Link from 'next/link';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { subjectIcon, yearLabel } from '@/data/subjects';
import { useLoad } from '@/hooks/useLoad';
import { attemptApi, summarize } from '@/services/attemptApi';

function RecordsView() {
  const { user } = useAuth();
  const stats = user?.stats;
  const { data: attempts, loading } = useLoad(() => attemptApi.listMine(), [user?.id]);

  if (loading) return <p className="font-semibold">Loading your records…</p>;
  const list = attempts ?? [];
  const summary = summarize(list);

  if (list.length === 0) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-extrabold">Your study records</h1>
        <p className="mb-4">You have not finished a quiz yet. Your XP and coins will show up here.</p>
        <Link href="/subjects" className="btn-primary">Pick a quiz</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Your study records</h1>

      {stats && (
        <section className="card" aria-labelledby="level">
          <h2 id="level" className="sr-only">Level</h2>
          <p className="text-sm font-bold">Level {stats.level}</p>
          <div
            className="my-2 h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
            role="progressbar" aria-valuenow={stats.xpIntoLevel} aria-valuemin={0} aria-valuemax={stats.xpPerLevel}
            aria-label={`Progress to level ${stats.level + 1}`}
          >
            <div className="h-full bg-brand" style={{ width: `${(stats.xpIntoLevel / stats.xpPerLevel) * 100}%` }} />
          </div>
          <p className="text-sm">{stats.xpToNextLevel} XP to level {stats.level + 1}</p>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card bg-sun">
          <p className="text-sm font-bold">Total XP</p>
          <p className="text-4xl font-extrabold" data-testid="rec-xp">{stats?.xp ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm font-bold">Coins</p>
          <p className="text-4xl font-extrabold" data-testid="rec-coins">🪙 {stats?.coins ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm font-bold">Quizzes finished</p>
          <p className="text-4xl font-extrabold">{list.length}</p>
        </div>
        <div className="card">
          <p className="text-sm font-bold">Correct answers</p>
          <p className="text-4xl font-extrabold">{summary.accuracy}%</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-2xl font-extrabold">Progress by subject</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {summary.subjects.map((s) => (
            <div key={s.key} className="card">
              <p className="font-extrabold">
                <span aria-hidden="true">{subjectIcon(s.subjectName, s.level)}</span> {s.subjectName}, {yearLabel(s.level, s.year)}
              </p>
              <div
                className="my-2 h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
                role="progressbar" aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100}
                aria-label={`${s.subjectName} ${yearLabel(s.level, s.year)} score`}
              >
                <div className="h-full bg-leaf" style={{ width: `${s.percent}%` }} />
              </div>
              <p className="text-sm">{s.percent}% correct · {s.quizzesDone} quiz{s.quizzesDone === 1 ? '' : 'zes'}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-extrabold">Recent quizzes</h2>
        <ul className="space-y-2">
          {list.slice(0, 8).map((a) => (
            <li key={a.id} className="card flex flex-wrap items-center justify-between gap-2 py-3">
              <span>
                <span className="font-bold">{a.quizTitle}</span>
                <span className="block text-sm">{a.subjectName}, {yearLabel(a.level, a.year)} · {a.status === 'failed' ? 'Out of hearts' : 'Finished'} · {new Date(a.takenAt).toLocaleDateString()}</span>
              </span>
              <span className="chip bg-sun">{a.correct}/{a.total} · +{a.points} XP · +{a.coins} 🪙</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function Records() {
  return (
    <RequireAuth>
      <RecordsView />
    </RequireAuth>
  );
}
