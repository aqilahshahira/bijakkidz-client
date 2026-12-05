'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AccountPanel from '@/components/AccountPanel';
import GoogleButton from '@/components/GoogleButton';
import { useAuth } from '@/contexts/AuthContext';

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function SignUpPage() {
  const { user, loading, register, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/');
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Your name needs at least 2 letters.');
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Your password needs at least 6 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    const result = await register({ name, email, password });
    setBusy(false);
    if (!result.success) setError(result.message);
    else if (!result.data) setNotice(result.message); // waiting for the email confirmation link
  }

  async function handleGoogle() {
    setError('');
    const result = await signInWithGoogle();
    if (!result.success) setError(result.message);
  }

  if (loading || user) return <p className="text-center font-semibold">Checking your login…</p>;

  return (
    <AccountPanel title="Create your account">
      {error && <p role="alert" className="error mb-4">{error}</p>}
      {notice ? (
        <p role="status" className="rounded-xl border-2 border-leaf bg-white p-4 font-semibold text-leaf">{notice}</p>
      ) : (
        <>
      <p className="mb-4 text-sm">
        New accounts start as students. If you are a teacher, ask an administrator to switch your account to teacher after you sign up.
      </p>
      <GoogleButton label="Sign up with Google" onClick={handleGoogle} disabled={busy} />
      <p className="my-4 text-center text-sm font-bold" aria-hidden="true">or sign up with your email</p>
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" maxLength={80} autoComplete="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="input"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="confirm" className="label">Confirm password</label>
          <input
            id="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="input"
            value={confirm} onChange={(e) => setConfirm(e.target.value)}
          />
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show passwords
          </label>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
        </>
      )}
      <p className="mt-4 text-sm">
        Already have an account? <Link href="/login" className="font-bold underline">Log in</Link>
      </p>
    </AccountPanel>
  );
}
