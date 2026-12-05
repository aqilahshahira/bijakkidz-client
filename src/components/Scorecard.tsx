import Link from 'next/link';
import Hearts from '@/components/Hearts';
import { formatWait, useCountdown } from '@/hooks/useCountdown';
import type { Scorecard as ScorecardData } from '@/types';

export interface MissedQuestion {
  id: string;
  text: string;
  yourAnswer: string;
  rightAnswer: string;
}

function Stat({ label, value, testId }: { label: string; value: React.ReactNode; testId?: string }) {
  return (
    <div className="card py-3 text-center">
      <p className="text-sm font-bold">{label}</p>
      <p className="text-3xl font-extrabold" data-testid={testId}>{value}</p>
    </div>
  );
}

// The result of one play-through: how it ended, what you got right, what it cost and what you earned.
export default function Scorecard({
  card, quizTitle, missed, loginHref, onAgain,
}: {
  card: ScorecardData;
  quizTitle: string;
  missed: MissedQuestion[];
  loginHref: string;
  onAgain: () => void;
}) {
  const failed = card.status === 'failed';
  const player = card.player;
  const wait = useCountdown(player && player.hearts < player.maxHearts ? player.nextHeartAt : null);
  const headline = failed ? 'Out of hearts!' : card.correct === card.total ? 'Perfect score!' : card.accuracy >= 50 ? 'Well done!' : 'Good try!';
  const canRetry = !player || player.hearts > 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5" data-testid="scorecard">
      <div className={`card text-center ${failed ? 'bg-white' : 'bg-sun'}`}>
        <p className="text-sm font-bold">{quizTitle}</p>
        <h1 className="text-3xl font-extrabold">{headline}</h1>
        <p className="mt-1">
          {failed
            ? `You ran out of hearts after ${card.answered} of ${card.total} questions. Rest a little and try again!`
            : `You answered all ${card.total} questions.`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Correct" value={`${card.correct}/${card.total}`} testId="sc-correct" />
        <Stat label="Accuracy" value={`${card.accuracy}%`} testId="sc-accuracy" />
        <Stat label="Hearts lost" value={card.heartsLost} testId="sc-hearts-lost" />
        <div className="card py-3 text-center">
          <p className="text-sm font-bold">Hearts left</p>
          <Hearts hearts={card.heartsLeft} size="text-xl" />
        </div>
      </div>

      <section className="card" aria-labelledby="earned">
        <h2 id="earned" className="mb-2 text-xl font-extrabold">{card.saved ? 'You earned' : 'You would have earned'}</h2>
        <ul className="mb-3 space-y-1">
          {card.breakdown.map((b) => (
            <li key={b.label} className="flex justify-between gap-3">
              <span>{b.label}</span>
              <span className="font-bold">+{b.xp} XP · +{b.coins} 🪙</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t-2 border-ink pt-2 text-lg font-extrabold">
          <span>Total</span>
          <span data-testid="sc-earned">+{card.xpEarned} XP · +{card.coinsEarned} 🪙</span>
        </p>
      </section>

      {player ? (
        <section className="card" aria-labelledby="totals">
          <h2 id="totals" className="mb-2 text-xl font-extrabold">Your totals</h2>
          <p className="mb-2 flex flex-wrap gap-x-6 font-bold">
            <span>⭐ {player.xp} XP</span>
            <span>🪙 {player.coins} coins</span>
            <span>Level {player.level}</span>
          </p>
          <div
            className="h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
            role="progressbar" aria-valuenow={player.xpIntoLevel} aria-valuemin={0} aria-valuemax={player.xpPerLevel}
            aria-label={`Progress to level ${player.level + 1}`}
          >
            <div className="h-full bg-brand" style={{ width: `${(player.xpIntoLevel / player.xpPerLevel) * 100}%` }} />
          </div>
          <p className="mt-1 text-sm">{player.xpToNextLevel} XP to level {player.level + 1}</p>
          {wait !== null && wait > 0 && (
            <p className="mt-2 text-sm font-semibold">Next heart in {formatWait(wait)}</p>
          )}
        </section>
      ) : (
        <section className="card bg-sun/40" aria-labelledby="save">
          <h2 id="save" className="mb-1 text-xl font-extrabold">Want to keep your XP and coins?</h2>
          <p className="mb-3">Guests can play, but nothing is saved. Log in to collect XP and coins, level up and see your records.</p>
          <Link href={loginHref} className="btn-primary">Log in to save progress</Link>
        </section>
      )}

      {missed.length > 0 && (
        <section className="card" aria-labelledby="missed">
          <h2 id="missed" className="mb-2 text-xl font-extrabold">Let’s look at these again</h2>
          <ul className="space-y-3">
            {missed.map((q) => (
              <li key={q.id}>
                <p className="font-bold">{q.text}</p>
                <p className="text-sm">You chose: {q.yourAnswer} · Right answer: {q.rightAnswer}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" onClick={onAgain} disabled={!canRetry}>
          {canRetry ? 'Play again' : 'No hearts left'}
        </button>
        <Link href="/subjects" className="btn-plain">Back to subjects</Link>
        {player && <Link href="/records" className="btn-plain">My records</Link>}
      </div>
    </div>
  );
}
