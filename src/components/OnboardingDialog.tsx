'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LEVELS } from '@/data/subjects';
import type { Level } from '@/types';

// Shown once, on top of every page, to a new account that has not filled in the welcome form yet.
// It cannot be closed without finishing it (the only other choice is to log out).
export default function OnboardingDialog() {
  const { user } = useAuth();
  return user && !user.onboarded ? <WelcomeForm key={user.id} initialName={user.name} /> : null;
}

function WelcomeForm({ initialName }: { initialName: string }) {
  const { completeOnboarding, logout } = useAuth();
  const router = useRouter();
  // Names from Google or the sign-up form are prefilled; the placeholder "User" is not a name.
  const [name, setName] = useState(initialName === 'User' ? '' : initialName);
  const [userType, setUserType] = useState<'student' | 'teacher'>('student');
  const [schoolLevel, setSchoolLevel] = useState<Level>('elementary');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Your name needs at least 2 letters.');
    setBusy(true);
    setError('');
    const result = await completeOnboarding({
      name: name.trim(),
      userType,
      schoolLevel: userType === 'student' ? schoolLevel : null,
    });
    setBusy(false);
    if (!result.success) return setError(result.message);
    router.push(userType === 'teacher' ? '/submission' : `/subjects?level=${schoolLevel}`);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4">
      <form
        onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="welcome-title"
        className="card w-full max-w-md space-y-4" data-testid="welcome-form"
      >
        <div>
          <h2 id="welcome-title" className="text-2xl font-extrabold">Welcome to BijakKidz! 👋</h2>
          <p className="text-sm">Tell us a little about you. You only do this once.</p>
        </div>
        {error && <p role="alert" className="error">{error}</p>}

        <div>
          <label htmlFor="welcome-name" className="label">Your name</label>
          <input id="welcome-name" autoFocus maxLength={80} autoComplete="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <fieldset>
          <legend className="label">I am a…</legend>
          <div className="grid grid-cols-2 gap-3">
            {([['student', '🎒 Student', 'Play quizzes, earn XP and coins'], ['teacher', '🧑‍🏫 Teacher', 'Make quizzes and share a code']] as const).map(([value, title, text]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-xl border-2 border-ink p-3 ${userType === value ? 'bg-sun shadow-[3px_3px_0_0_var(--color-ink)]' : 'bg-white'}`}
              >
                <input type="radio" name="userType" value={value} className="sr-only" checked={userType === value} onChange={() => setUserType(value)} />
                <span className="block font-extrabold">{title}</span>
                <span className="block text-xs">{text}</span>
              </label>
            ))}
          </div>
          {userType === 'teacher' && (
            <p className="mt-2 text-sm">Choose Teacher only if you will make quizzes for a class. You cannot change this yourself afterwards.</p>
          )}
        </fieldset>

        {userType === 'student' && (
          <div>
            <label htmlFor="welcome-level" className="label">School level</label>
            <select id="welcome-level" className="input" value={schoolLevel} onChange={(e) => setSchoolLevel(e.target.value as Level)}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.label} ({l.unit}s {l.years[0]}–{l.years[l.years.length - 1]})</option>
              ))}
            </select>
          </div>
        )}

        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
        <button type="button" className="block w-full text-center text-sm font-bold underline" onClick={() => void logout()}>Log out</button>
      </form>
    </div>
  );
}
