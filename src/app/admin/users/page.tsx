'use client';

import { useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useLoad } from '@/hooks/useLoad';
import { userApi } from '@/services/userApi';
import type { Role } from '@/types';

const ROLES: Role[] = ['student', 'teacher', 'admin'];

function People() {
  const { user: me } = useAuth();
  const { data: people, loading, reload } = useLoad(() => userApi.listAll(), []);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function change(id: string, name: string, role: Role) {
    setMessage('');
    setError('');
    const result = await userApi.changeRole(id, role);
    if (result.success) setMessage(`${name} is now a ${role}.`);
    else setError(result.message);
    reload();
  }

  return (
    <div>
      <h1 className="mb-1 text-3xl font-extrabold tracking-tight">People</h1>
      <p className="mb-4 text-sm">Switch a sign-up to teacher so they can create quizzes. Only administrators see this page.</p>
      {message && <p role="status" className="mb-4 rounded-xl border-2 border-leaf bg-white px-3 py-2 font-semibold text-leaf">{message}</p>}
      {error && <p role="alert" className="error mb-4">{error}</p>}

      {loading ? (
        <p className="font-semibold">Loading people…</p>
      ) : (
        <ul className="space-y-3">
          {(people ?? []).map((p) => (
            <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <span className="font-bold">{p.name}</span>
                {p.id === me?.id && <span className="chip ml-2 bg-sun text-xs">you</span>}
                <span className="block text-sm">{p.email}</span>
              </span>
              <label className="flex items-center gap-2 text-sm font-bold">
                Role
                <select
                  className="input w-auto" value={p.role}
                  onChange={(e) => change(p.id, p.name, e.target.value as Role)}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PeoplePage() {
  return (
    <RequireAuth roles={['admin']}>
      <People />
    </RequireAuth>
  );
}
