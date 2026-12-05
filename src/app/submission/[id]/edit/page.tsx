'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import QuizForm from '@/components/QuizForm';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useLoad } from '@/hooks/useLoad';
import { canManage, quizApi } from '@/services/quizApi';

function EditQuiz() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: found, loading } = useLoad(() => quizApi.open(id), [id]);

  if (loading || !found) return <p className="font-semibold">Loading quiz…</p>;
  const quiz = found.status === 'ok' ? found.quiz : null;
  if (!quiz || !canManage(user, quiz)) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-extrabold">Quiz not available</h1>
        <p className="mb-4">This quiz does not exist, or it belongs to another teacher.</p>
        <Link href="/submission" className="btn-primary">Back to my quizzes</Link>
      </div>
    );
  }
  return <QuizForm quiz={quiz} />;
}

export default function EditQuizPage() {
  return (
    <RequireAuth roles={['teacher', 'admin']}>
      <EditQuiz />
    </RequireAuth>
  );
}
