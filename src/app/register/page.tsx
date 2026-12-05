'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { quizApi } from '@/services/quizApi';

function JoinForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const clean = code.trim().toUpperCase();
    if (!clean) return setError('Type the code your teacher gave you.');
    setBusy(true);
    const result = await quizApi.getByCode(clean);
    setBusy(false);
    if (!result.success || !result.data) return setError(result.message);
    router.push(`/quiz/${result.data.id}?code=${encodeURIComponent(clean)}`);
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-4 text-3xl font-extrabold tracking-tight">Enter the code from your teacher</h1>
      <form noValidate onSubmit={handleSubmit} className="card space-y-4">
        {error && <p role="alert" className="error">{error}</p>}
        <div>
          <label htmlFor="code" className="label">Quiz code</label>
          <input
            id="code" className="input text-center text-2xl font-extrabold uppercase tracking-widest" maxLength={6}
            autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)}
          />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Looking…' : 'Join quiz'}</button>
      </form>
    </div>
  );
}

export default function Register() {
  return (
    <RequireAuth>
      <JoinForm />
    </RequireAuth>
  );
}
