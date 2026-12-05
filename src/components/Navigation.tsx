'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import StatChips from '@/components/StatChips';
import { isStaff } from '@/services/quizApi';

export default function Navigation() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/subjects', label: 'Subjects' },
    ...(user ? [{ href: '/records', label: 'Records' }, { href: '/register', label: 'Join quiz' }] : []),
    ...(isStaff(user) ? [{ href: '/submission', label: 'Manage quizzes' }] : []),
    ...(user?.role === 'admin' ? [{ href: '/admin/users', label: 'People' }] : []),
  ];

  const linkClass = (href: string) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return `rounded-lg px-3 py-1.5 font-bold ${active ? 'bg-sun text-ink' : 'hover:bg-white/15'}`;
  };

  return (
    <header className="border-b-2 border-ink bg-ink text-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-3" aria-label="Main">
        <Link href="/" className="mr-4 text-xl font-extrabold tracking-tight">
          Bijak<span className="text-sun">Kidz</span>
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={linkClass(l.href)} aria-current={pathname === l.href ? 'page' : undefined}>
            {l.label}
          </Link>
        ))}

        <div className="ml-auto flex items-center gap-2">
          {loading ? null : user ? (
            <>
              <StatChips stats={user.stats} />
              <span className="hidden text-sm lg:inline">
                {user.name} <span className="chip border-white/60 text-xs">{user.role}</span>
              </span>
              <button
                className="rounded-lg border-2 border-white/60 px-3 py-1 text-sm font-bold hover:bg-white/15"
                onClick={async () => {
                  await logout();
                  router.push('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkClass('/login')}>Log in</Link>
              <Link href="/signup" className="rounded-lg bg-sun px-3 py-1.5 font-bold text-ink">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
