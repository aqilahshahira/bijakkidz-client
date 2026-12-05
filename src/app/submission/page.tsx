'use client';

import Link from 'next/link';
import { useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { subjectIcon, yearLabel } from '@/data/subjects';
import { useLoad } from '@/hooks/useLoad';
import { quizApi } from '@/services/quizApi';

function ManageQuizzes() {
  const { user } = useAuth();
  const [copiedId, setCopiedId] = useState('');
  const { data: quizzes, loading, reload } = useLoad(() => quizApi.listMine(), [user?.id]);

  async function remove(id: string, title: string) {
    if (!window.confirm(`Delete “${title}”? Students will no longer be able to join it.`)) return;
    const result = await quizApi.remove(id);
    if (!result.success) window.alert(result.message);
    reload();
  }

  async function copy(id: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
    } catch {
      setCopiedId('');
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Manage quizzes</h1>
        <Link href="/submission/new" className="btn-primary">+ New quiz</Link>
      </div>

      {loading ? (
        <p className="font-semibold">Loading your quizzes…</p>
      ) : !quizzes || quizzes.length === 0 ? (
        <div className="card text-center">
          <p className="mb-3">You have not created a quiz yet.</p>
          <Link href="/submission/new" className="btn-primary">Create your first quiz</Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {quizzes.map((quiz) => (
            <li key={quiz.id} className="card flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xl font-extrabold">{quiz.title}</p>
                <p className="text-sm">
                  <span aria-hidden="true">{subjectIcon(quiz.subjectName, quiz.level)}</span> {quiz.subjectName}, {yearLabel(quiz.level, quiz.year)} · {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
                  {user?.role === 'admin' && ` · by ${quiz.createdByName}`}
                </p>
                <p className="mt-1 text-sm">{quiz.isPublic ? 'Listed under Subjects' : 'Code only'}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button className="chip bg-sun text-lg tracking-widest" onClick={() => copy(quiz.id, quiz.code)} aria-label={`Copy code ${quiz.code}`}>
                  {copiedId === quiz.id ? 'Copied' : quiz.code}
                </button>
                <Link href={`/submission/${quiz.id}/results`} className="btn-sun text-sm">Results</Link>
                <Link href={`/submission/${quiz.id}/edit`} className="btn-plain text-sm">Edit</Link>
                <button className="btn-danger text-sm" onClick={() => remove(quiz.id, quiz.title)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SubmissionPage() {
  return (
    <RequireAuth roles={['teacher', 'admin']}>
      <ManageQuizzes />
    </RequireAuth>
  );
}
