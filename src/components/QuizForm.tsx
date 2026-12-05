'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LEVELS, levelInfo, yearLabel } from '@/data/subjects';
import { quizApi } from '@/services/quizApi';
import { uid } from '@/lib/id';
import type { Level, Question, Quiz } from '@/types';

const LETTERS = ['A', 'B', 'C', 'D'];
const blankQuestion = (): Question => ({ id: uid(), text: '', choices: ['', '', '', ''], answerIndex: 0 });

export default function QuizForm({ quiz }: { quiz?: Quiz }) {
  const router = useRouter();
  const [title, setTitle] = useState(quiz?.title ?? '');
  const [level, setLevel] = useState<Level>(quiz?.level ?? 'elementary');
  const [subjectName, setSubjectName] = useState(quiz?.subjectName ?? levelInfo(quiz?.level ?? 'elementary').subjects[0].name);
  const [year, setYear] = useState(quiz?.year ?? levelInfo(quiz?.level ?? 'elementary').years[0]);
  const [isPublic, setIsPublic] = useState(quiz?.isPublic ?? false);
  const [questions, setQuestions] = useState<Question[]>(quiz ? quiz.questions.map((q) => ({ answerIndex: 0, ...q })) : [blankQuestion()]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<Quiz | null>(null);
  const [copied, setCopied] = useState(false);

  // Each school level has its own years and subjects, so changing the level picks valid ones.
  function changeLevel(next: Level) {
    const info = levelInfo(next);
    setLevel(next);
    setSubjectName(info.subjects.some((s) => s.name === subjectName) ? subjectName : info.subjects[0].name);
    setYear(info.years[0]);
  }
  const info = levelInfo(level);

  const patchQuestion = (id: string, patch: Partial<Question>) =>
    setQuestions((list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  const patchChoice = (q: Question, i: number, value: string) =>
    patchQuestion(q.id, { choices: q.choices.map((c, ci) => (ci === i ? value : c)) });

  function validate(): string[] {
    const found: string[] = [];
    if (!title.trim()) found.push('Give the quiz a title.');
    questions.forEach((q, i) => {
      if (!q.text.trim()) found.push(`Question ${i + 1}: write the question.`);
      if (q.choices.some((c) => !c.trim())) found.push(`Question ${i + 1}: fill in all four answers.`);
    });
    return found;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (found.length) return;

    const input = {
      title: title.trim(), level, subjectName, year, isPublic,
      questions: questions.map((q) => ({ ...q, text: q.text.trim(), choices: q.choices.map((c) => c.trim()) })),
    };
    setBusy(true);
    const result = quiz ? await quizApi.update(quiz.id, input) : await quizApi.create(input);
    setBusy(false);
    if (!result.success || !result.data) return setErrors([result.message]);
    if (quiz) router.push('/submission');
    else setCreated(result.data);
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (created) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-extrabold">Quiz published</h1>
        <p>Share this code with your students:</p>
        <p className="my-3 text-5xl font-extrabold tracking-widest">{created.code}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button className="btn-sun" onClick={() => copyCode(created.code)}>{copied ? 'Copied' : 'Copy code'}</button>
          <Link href="/submission" className="btn-plain">My quizzes</Link>
          <button className="btn-plain" onClick={() => window.location.reload()}>Add another quiz</button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{quiz ? 'Edit quiz' : 'Create a quiz'}</h1>

      {errors.length > 0 && (
        <div role="alert" className="error">
          <p className="mb-1">Please fix this before saving:</p>
          <ul className="list-disc pl-5">{errors.map((er) => <li key={er}>{er}</li>)}</ul>
        </div>
      )}

      <div className="card space-y-4">
        <div>
          <label htmlFor="title" className="label">Quiz title</label>
          <input id="title" className="input" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label htmlFor="level" className="label">School level</label>
          <select id="level" className="input" value={level} onChange={(e) => changeLevel(e.target.value as Level)}>
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="subject" className="label">Subject</label>
            <select id="subject" className="input" value={subjectName} onChange={(e) => setSubjectName(e.target.value)}>
              {info.subjects.map((s) => <option key={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="year" className="label">{info.unit}</label>
            <select id="year" className="input" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {info.years.map((y) => <option key={y} value={y}>{yearLabel(level, y)}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-start gap-2 font-semibold">
          <input type="checkbox" className="mt-1" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          <span>
            Also list this quiz under Subjects
            <span className="block text-sm font-normal">Off means only students with the code can join.</span>
          </span>
        </label>
      </div>

      {questions.map((q, qi) => (
        <fieldset key={q.id} className="card space-y-3">
          <legend className="sr-only">Question {qi + 1}</legend>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Question {qi + 1}</h2>
            {questions.length > 1 && (
              <button type="button" className="btn-danger text-sm" onClick={() => setQuestions((l) => l.filter((x) => x.id !== q.id))}>
                Remove
              </button>
            )}
          </div>
          <div>
            <label htmlFor={`q-${q.id}`} className="label">Question</label>
            <input id={`q-${q.id}`} className="input" value={q.text} onChange={(e) => patchQuestion(q.id, { text: e.target.value })} />
          </div>
          <div className="space-y-2">
            <p className="label">Answers (select the right one)</p>
            {q.choices.map((choice, ci) => (
              <div key={ci} className="flex items-center gap-2">
                <input
                  type="radio" name={`answer-${q.id}`} checked={q.answerIndex === ci}
                  onChange={() => patchQuestion(q.id, { answerIndex: ci })}
                  aria-label={`Mark answer ${LETTERS[ci]} as correct`} className="h-5 w-5"
                />
                <span className="w-5 font-bold">{LETTERS[ci]}</span>
                <input
                  className="input" aria-label={`Answer ${LETTERS[ci]} for question ${qi + 1}`}
                  value={choice} onChange={(e) => patchChoice(q, ci, e.target.value)}
                />
              </div>
            ))}
          </div>
        </fieldset>
      ))}

      <button type="button" className="btn-sun w-full text-lg" onClick={() => setQuestions((l) => [...l, blankQuestion()])}>
        + Add question
      </button>

      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : quiz ? 'Save changes' : 'Publish quiz'}
        </button>
        <Link href="/submission" className="btn-plain">Cancel</Link>
      </div>
    </form>
  );
}
