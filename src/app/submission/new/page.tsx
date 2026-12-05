'use client';

import QuizForm from '@/components/QuizForm';
import RequireAuth from '@/components/RequireAuth';

export default function NewQuizPage() {
  return (
    <RequireAuth roles={['teacher', 'admin']}>
      <QuizForm />
    </RequireAuth>
  );
}
