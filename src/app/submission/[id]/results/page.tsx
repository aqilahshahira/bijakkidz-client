'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import RequireAuth from '@/components/RequireAuth';
import { yearLabel } from '@/data/subjects';
import { useLoad } from '@/hooks/useLoad';
import { quizApi } from '@/services/quizApi';
import type { QuestionResult } from '@/types';

const LETTERS = ['A', 'B', 'C', 'D'];

function Distribution({ q, index }: { q: QuestionResult; index: number }) {
  return (
    <li className="card" data-testid={`question-${index + 1}`}>
      <p className="mb-1 text-sm font-bold">Question {index + 1} · {q.answered} {q.answered === 1 ? 'student' : 'students'} answered</p>
      <p className="mb-3 text-lg font-extrabold">{q.text}</p>
      <ul className="space-y-2">
        {q.choices.map((choice, i) => {
          const percent = q.answered ? Math.round((q.counts[i] / q.answered) * 100) : 0;
          const right = i === q.answerIndex;
          return (
            <li key={i}>
              <div className="flex justify-between gap-3 text-sm font-bold">
                <span>{LETTERS[i]}. {choice}{right && <span className="ml-2 chip border-leaf text-leaf">Correct</span>}</span>
                <span data-testid={`count-${index + 1}-${LETTERS[i]}`}>
                  {q.counts[i]} {q.counts[i] === 1 ? 'student' : 'students'} · {percent}%
                </span>
              </div>
              <div
                className="mt-1 h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
                role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}
                aria-label={`${LETTERS[i]}: ${q.counts[i]} students`}
              >
                <div className={`h-full ${right ? 'bg-leaf' : 'bg-coral'}`} style={{ width: `${percent}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

function ResultsView() {
  const { id } = useParams<{ id: string }>();
  const { data: response, loading } = useLoad(() => quizApi.results(id), [id]);

  if (loading) return <p className="font-semibold">Loading results…</p>;
  if (!response?.success || !response.data)
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-extrabold">Results are not available</h1>
        <p className="mb-4">{response?.message ?? 'Something went wrong.'}</p>
        <Link href="/submission" className="btn-primary">Back to my quizzes</Link>
      </div>
    );
  const r = response.data;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/submission" className="text-sm font-bold underline">← My quizzes</Link>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{r.quiz.title}: results</h1>
        <p>{r.quiz.subjectName}, {yearLabel(r.quiz.level, r.quiz.year)} · {r.quiz.questionCount} questions</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card bg-sun"><p className="text-sm font-bold">Students</p><p className="text-4xl font-extrabold" data-testid="participants">{r.participants}</p></div>
        <div className="card"><p className="text-sm font-bold">Average correct</p><p className="text-4xl font-extrabold">{r.averageCorrect} / {r.quiz.questionCount}</p></div>
        <div className="card"><p className="text-sm font-bold">Finished all questions</p><p className="text-4xl font-extrabold">{r.ranking.filter((s) => s.status === 'completed').length}</p></div>
      </div>

      <p className="text-sm">
        Scores count this quiz only. Each student appears once, with their best try, and your own tries are left out.
        {r.skippedOldVersions > 0 && ` ${r.skippedOldVersions} earlier ${r.skippedOldVersions === 1 ? 'try was' : 'tries were'} left out because you changed the questions afterwards.`}
      </p>

      <section aria-labelledby="ranking">
        <h2 id="ranking" className="mb-3 text-2xl font-extrabold">Ranking</h2>
        {r.ranking.length === 0 ? (
          <div className="card"><p>Nobody has finished this quiz yet. Share the code and check back.</p></div>
        ) : (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left" data-testid="ranking">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="px-4 py-2">Rank</th><th className="px-4 py-2">Student</th>
                  <th className="px-4 py-2">Correct</th><th className="px-4 py-2">Accuracy</th>
                  <th className="px-4 py-2">Tries</th><th className="px-4 py-2">Result</th>
                </tr>
              </thead>
              <tbody>
                {r.ranking.map((s) => (
                  <tr key={s.userId} className="border-b border-ink/20 last:border-0">
                    <td className="px-4 py-2 font-extrabold">{s.rank}</td>
                    <td className="px-4 py-2"><span className="font-bold">{s.name}</span><span className="block text-xs">{s.email}</span></td>
                    <td className="px-4 py-2 font-bold">{s.correct} / {s.total}</td>
                    <td className="px-4 py-2">{s.accuracy}%</td>
                    <td className="px-4 py-2">{s.attempts}</td>
                    <td className="px-4 py-2">{s.status === 'completed' ? 'Finished' : `Out of hearts after ${s.answered}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="answers">
        <h2 id="answers" className="mb-3 text-2xl font-extrabold">How students answered</h2>
        <ul className="space-y-4">{r.questions.map((q, i) => <Distribution key={q.id} q={q} index={i} />)}</ul>
      </section>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <RequireAuth roles={['teacher', 'admin']}>
      <ResultsView />
    </RequireAuth>
  );
}
