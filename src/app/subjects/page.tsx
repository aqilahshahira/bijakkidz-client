import { Suspense } from 'react';
import SubjectsView from './SubjectsView';

export default function SubjectsPage() {
  return (
    <Suspense fallback={<p className="font-semibold">Loading subjects…</p>}>
      <SubjectsView />
    </Suspense>
  );
}
