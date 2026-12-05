'use client';

import { supabaseConfigured } from '@/lib/supabase';

export default function ConfigNotice() {
  if (supabaseConfigured) return null;
  return (
    <div role="alert" className="border-b-2 border-ink bg-sun px-4 py-3 text-center text-sm font-bold">
      Supabase is not connected. Copy <code>.env.example</code> to <code>.env.local</code>, add your project URL and anon key, then restart.
    </div>
  );
}
