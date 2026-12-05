import Link from 'next/link';
import { LEVELS, yearLabel } from '@/data/subjects';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="max-w-2xl">
        <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
          Learn a little every day and collect your points.
        </h1>
        <p className="mt-4 text-lg">
          For elementary school and high school. Pick your year, practise each subject and watch your progress grow. You can play without logging in. Got a code from your teacher? Log in and join the quiz.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/subjects" className="btn-primary">Start learning</Link>
          <Link href="/register" className="btn-sun">I have a code</Link>
        </div>
      </section>

      <section aria-labelledby="years" className="space-y-5">
        <h2 id="years" className="text-2xl font-extrabold">Choose your school level and year</h2>
        {LEVELS.map((l) => (
          <div key={l.id}>
            <h3 className="mb-2 text-lg font-extrabold">{l.label}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {l.years.map((y) => (
                <Link key={y} href={`/subjects?level=${l.id}&year=${y}`} className="card text-center text-xl font-extrabold hover:bg-sun">
                  {yearLabel(l.id, y)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="mb-1 text-xl font-extrabold">For students</h2>
          <p>
            You start with 5 hearts. A wrong answer costs a heart, and one comes back every 15 minutes. Correct answers earn XP and coins that are saved to your account,
            and your scorecard shows how each quiz went.
          </p>
        </div>
        <div className="card">
          <h2 className="mb-1 text-xl font-extrabold">For teachers</h2>
          <p>Write a quiz, add as many questions as you like, and share the code with your class. You can edit it any time.</p>
        </div>
      </section>
    </div>
  );
}
