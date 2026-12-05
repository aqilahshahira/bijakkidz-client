'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LEVELS, levelInfo, parseLevel, parseYear, yearLabel } from '@/data/subjects';
import { useAuth } from '@/contexts/AuthContext';
import { useLoad } from '@/hooks/useLoad';
import { quizApi } from '@/services/quizApi';

export default function SubjectsView() {
  const params = useSearchParams();
  const level = parseLevel(params.get('level'));
  const year = parseYear(level, params.get('year'));
  const info = levelInfo(level);
  const { user } = useAuth();
  const { data: quizzes, loading } = useLoad(() => quizApi.listPublic(), []);

  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold tracking-tight">Subjects</h1>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Choose your school level">
        {LEVELS.map((l) => (
          <Link
            key={l.id} href={`/subjects?level=${l.id}`} scroll={false} aria-current={l.id === level ? 'true' : undefined}
            className={`rounded-xl border-2 border-ink px-4 py-2 font-extrabold ${l.id === level ? 'bg-brand text-white shadow-[3px_3px_0_0_var(--color-ink)]' : 'bg-white hover:bg-sun/40'}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={`Choose your ${info.unit.toLowerCase()}`}>
        {info.years.map((y) => (
          <Link
            key={y} href={`/subjects?level=${level}&year=${y}`} scroll={false} aria-current={y === year ? 'true' : undefined}
            className={`rounded-xl border-2 border-ink px-4 py-2 font-extrabold ${y === year ? 'bg-sun shadow-[3px_3px_0_0_var(--color-ink)]' : 'bg-white hover:bg-sun/40'}`}
          >
            {yearLabel(level, y)}
          </Link>
        ))}
      </div>

      {!user && (
        <p className="mb-5 rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm">
          You can play the BijakKidz quizzes without logging in. <Link href="/login" className="font-bold underline">Log in</Link> to save your XP and coins and to open quizzes from your teacher.
        </p>
      )}

      {loading ? (
        <p className="font-semibold">Loading subjects…</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {info.subjects.map((subject) => {
            const list = (quizzes ?? []).filter((q) => q.level === level && q.year === year && q.subjectName === subject.name);
            return (
              <section key={subject.name} className="card" aria-labelledby={`s-${subject.name}`}>
                <h2 id={`s-${subject.name}`} className="mb-3 text-xl font-extrabold">
                  <span aria-hidden="true">{subject.icon}</span> {subject.name}
                </h2>
                {list.length === 0 ? (
                  <p className="text-sm">No quizzes for {yearLabel(level, year)} yet. Ask your teacher for a code to join one.</p>
                ) : (
                  <ul className="space-y-2">
                    {list.map((quiz) => {
                      const locked = !user && !quiz.official;
                      return (
                        <li key={quiz.id} className="flex items-center justify-between gap-3">
                          <span>
                            <span className="font-bold">{quiz.title}</span>
                            <span className="block text-sm">
                              {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
                              {!quiz.official && ` · by ${quiz.createdByName}`}
                            </span>
                          </span>
                          {locked ? (
                            <Link href={`/login?next=${encodeURIComponent(`/quiz/${quiz.id}`)}`} className="btn-plain text-sm">🔒 Log in</Link>
                          ) : (
                            <Link href={`/quiz/${quiz.id}`} className="btn-primary text-sm">Start</Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
