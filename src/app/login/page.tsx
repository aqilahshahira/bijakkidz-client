'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AccountPanel from '@/components/AccountPanel';
import GoogleButton from '@/components/GoogleButton';
import { useAuth } from '@/contexts/AuthContext';

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

// Only allow redirects to pages inside this site. The page is remembered across the trip to Google.
function nextPath(): string {
  let next = new URLSearchParams(window.location.search).get('next');
  try {
    next ??= window.sessionStorage.getItem('bk:next');
    window.sessionStorage.removeItem('bk:next');
  } catch {
    // Session storage unavailable: fall back to the home page.
  }
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}

export default function LoginPage() {
  const { user, loading, login, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(nextPath());
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Your password has at least 6 characters.');
    setBusy(true);
    const result = await login({ email, password });
    setBusy(false);
    if (!result.success) setError(result.message);
  }

  async function handleGoogle() {
    setError('');
    const next = new URLSearchParams(window.location.search).get('next');
    try {
      if (next) window.sessionStorage.setItem('bk:next', next);
    } catch {
      // Not critical.
    }
    const result = await signInWithGoogle();
    if (!result.success) setError(result.message);
  }

  if (loading || user) return <p className="text-center font-semibold">Checking your login…</p>;

  return (
    <AccountPanel title="Log in">
      {error && <p role="alert" className="error mb-4">{error}</p>}
      <GoogleButton label="Continue with Google" onClick={handleGoogle} disabled={busy} />
      <p className="my-4 text-center text-sm font-bold" aria-hidden="true">or use your email</p>
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="input"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-4 text-sm">
        New here? <Link href="/signup" className="font-bold underline">Create an account</Link>
      </p>
    </AccountPanel>
  );
}
