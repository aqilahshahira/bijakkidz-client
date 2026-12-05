'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Hearts from '@/components/Hearts';
import Scorecard, { type MissedQuestion } from '@/components/Scorecard';
import { useAuth } from '@/contexts/AuthContext';
import { yearLabel } from '@/data/subjects';
import { formatWait, useCountdown } from '@/hooks/useCountdown';
import { useLoad } from '@/hooks/useLoad';
import { gameApi } from '@/services/gameApi';
import { quizApi } from '@/services/quizApi';
import type { AnswerResult, Quiz } from '@/types';

const LETTERS = ['A', 'B', 'C', 'D'];
const here = () => window.location.pathname + window.location.search;
const codeParam = () => new URLSearchParams(window.location.search).get('code');

function Message({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <div className="card mx-auto max-w-md text-center">
      <h1 className="mb-2 text-2xl font-extrabold">{title}</h1>
      <p className="mb-4">{text}</p>
      <Link href={href} className="btn-primary">{action}</Link>
    </div>
  );
}

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [round, setRound] = useState(0);
  // Guests can open official quizzes, so this waits for the login check and then asks the API.
  const { data, loading } = useLoad(
    () => (authLoading ? Promise.resolve(null) : quizApi.open(id, codeParam())),
    [id, user?.id, authLoading],
  );

  if (authLoading || loading || !data) return <p className="font-semibold">Loading quiz…</p>;
  if (data.status === 'needs-login')
    return (
      <Message
        title="Log in to play this quiz"
        text="This quiz was made by a teacher, so you need to log in first. Quizzes from the BijakKidz team are open to everyone."
        href={`/login?next=${encodeURIComponent(here())}`} action="Log in"
      />
    );
  if (data.status === 'needs-code')
    return <Message title="This quiz needs a code" text="Ask your teacher for the code and enter it on the Join quiz page." href="/register" action="Enter a code" />;
  if (data.status !== 'ok')
    return (
      <Message
        title={data.status === 'not-found' ? 'Quiz not found' : 'Something went wrong'}
        text={data.message} href="/subjects" action="Back to subjects"
      />
    );
  return <PlayGate key={round} quiz={data.quiz} onAgain={() => setRound((r) => r + 1)} />;
}

type Start =
  | { kind: 'starting' }
  | { kind: 'ready'; sessionId: string | null; hearts: number; nextHeartAt: string | null }
  | { kind: 'no-hearts'; nextHeartAt: string | null }
  | { kind: 'error'; message: string };

// Logged-in players start a saved session (which needs a heart). Guests start straight away with 5 hearts.
function PlayGate({ quiz, onAgain }: { quiz: Quiz; onAgain: () => void }) {
  const { user, refresh } = useAuth();
  const [start, setStart] = useState<Start>(user ? { kind: 'starting' } : { kind: 'ready', sessionId: null, hearts: 5, nextHeartAt: null });

  useEffect(() => {
    if (!user) return;
    let alive = true;
    gameApi.start(quiz.id, codeParam()).then((result) => {
      if (!alive) return;
      if (result.success && result.data) {
        setStart({ kind: 'ready', sessionId: result.data.sessionId, hearts: result.data.hearts, nextHeartAt: result.data.nextHeartAt });
      } else if (result.status === 409) {
        const data = result.data as unknown as { nextHeartAt?: string | null } | undefined;
        setStart({ kind: 'no-hearts', nextHeartAt: data?.nextHeartAt ?? null });
        void refresh();
      } else {
        setStart({ kind: 'error', message: result.message });
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.id, user?.id]);

  if (start.kind === 'starting') return <p className="font-semibold">Getting your quiz ready…</p>;
  if (start.kind === 'error') return <Message title="Could not start the quiz" text={start.message} href="/subjects" action="Back to subjects" />;
  if (start.kind === 'no-hearts') return <NoHearts nextHeartAt={start.nextHeartAt} onAgain={onAgain} />;
  return <Player quiz={quiz} sessionId={start.sessionId} startHearts={start.hearts} onAgain={onAgain} />;
}

function NoHearts({ nextHeartAt, onAgain }: { nextHeartAt: string | null; onAgain: () => void }) {
  const wait = useCountdown(nextHeartAt);
  const ready = wait === 0 || nextHeartAt === null;
  return (
    <div className="card mx-auto max-w-md text-center" data-testid="no-hearts">
      <Hearts hearts={0} size="text-4xl" />
      <h1 className="my-2 text-2xl font-extrabold">You are out of hearts</h1>
      <p className="mb-4">
        {ready ? 'A heart has come back. You can play again!' : `Take a short break. Your next heart comes back in ${formatWait(wait ?? 0)}.`}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn-primary" disabled={!ready} onClick={onAgain}>Try again</button>
        <Link href="/subjects" className="btn-plain">Back to subjects</Link>
      </div>
    </div>
  );
}

interface Feedback {
  correct: boolean;
  correctIndex: number;
  picked: number;
  result: AnswerResult;
}

function Player({ quiz, sessionId, startHearts, onAgain }: { quiz: Quiz; sessionId: string | null; startHearts: number; onAgain: () => void }) {
  const { user, refresh } = useAuth();
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hearts, setHearts] = useState(startHearts);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [finished, setFinished] = useState<AnswerResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const total = quiz.questions.length;
  const question = quiz.questions[index];

  // Picking an answer sends it straight to the server, which grades it and takes a heart for a wrong one.
  async function pick(choice: number) {
    if (busy || feedback) return;
    setBusy(true);
    setError('');
    const next = [...choices, choice];
    const response = sessionId
      ? await gameApi.answer(sessionId, question.id, choice)
      : await gameApi.guestAnswer(quiz.id, next);
    setBusy(false);
    if (!response.success || !response.data) return setError(response.message);
    const result = response.data;
    setChoices(next);
    setHearts(result.heartsLeft);
    setFeedback({ correct: result.correct, correctIndex: result.correctIndex, picked: choice, result });
    if (!result.correct)
      setMissed((list) => [
        ...list,
        { id: question.id, text: question.text, yourAnswer: question.choices[choice], rightAnswer: question.choices[result.correctIndex] },
      ]);
    if (sessionId) void refresh(); // keeps the hearts, coins and XP in the top bar up to date
  }

  function next() {
    if (!feedback) return;
    if (feedback.result.status !== 'active') return setFinished(feedback.result);
    setIndex(index + 1);
    setFeedback(null);
  }

  if (total === 0) return <p className="card">This quiz has no questions yet.</p>;

  if (finished?.scorecard)
    return (
      <Scorecard
        card={finished.scorecard} quizTitle={quiz.title} missed={missed} onAgain={onAgain}
        loginHref={`/login?next=${encodeURIComponent(here())}`}
      />
    );

  const last = feedback?.result.status !== undefined && feedback.result.status !== 'active';
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-1 flex items-center justify-between gap-3">
        <p className="text-sm font-bold">{quiz.subjectName}, {yearLabel(quiz.level, quiz.year)} · {quiz.title}</p>
        <span data-testid="player-hearts"><Hearts hearts={hearts} /></span>
      </div>
      <div
        className="mb-4 h-3 overflow-hidden rounded-full border-2 border-ink bg-white"
        role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={total} aria-label="Question progress"
      >
        <div className="h-full bg-brand" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      {!user && (
        <p className="mb-3 text-sm">
          Playing as a guest: your XP and coins will not be saved. <Link href={`/login?next=${encodeURIComponent(here())}`} className="font-bold underline">Log in</Link>
        </p>
      )}

      <div className="card">
        <h1 className="mb-1 text-sm font-bold">Question {index + 1} of {total}</h1>
        <p className="mb-4 text-2xl font-extrabold">{question.text}</p>
        <div className="space-y-3">
          {question.choices.map((choice, i) => {
            const state = !feedback ? 'bg-white hover:bg-sun/40'
              : i === feedback.correctIndex ? 'bg-leaf text-white'
              : i === feedback.picked ? 'bg-coral text-white'
              : 'bg-white opacity-60';
            return (
              <button
                key={i} disabled={busy || !!feedback} onClick={() => void pick(i)}
                className={`flex w-full items-center gap-3 rounded-xl border-2 border-ink px-4 py-3 text-left text-lg font-bold ${state}`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-current">{LETTERS[i]}</span>
                {choice}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-4 min-h-6 font-bold">
          {feedback && (feedback.correct
            ? 'Correct!'
            : `Not quite. The answer is ${LETTERS[feedback.correctIndex]}. You lost a heart.`)}
        </div>
        {error && <p role="alert" className="error mt-3">{error}</p>}
        <button className="btn-primary mt-3" disabled={!feedback} onClick={next}>
          {!feedback ? 'Pick an answer' : last ? 'See my scorecard' : 'Next question'}
        </button>
      </div>
    </div>
  );
}
