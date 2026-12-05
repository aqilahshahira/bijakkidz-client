'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { Role } from '@/types';

export default function RequireAuth({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <p className="text-center font-semibold">Checking your login…</p>;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-extrabold">You do not have access to this page</h1>
        <p className="mb-4">
          {roles.includes('student')
            ? 'This page is not available for your account.'
            : roles.includes('teacher')
              ? 'Only teachers and administrators can create or edit quizzes. Ask an administrator to switch your account to teacher.'
              : 'Only administrators can open this page.'}
        </p>
        <Link href="/subjects" className="btn-primary">Go to subjects</Link>
      </div>
    );
  }

  return <>{children}</>;
}
