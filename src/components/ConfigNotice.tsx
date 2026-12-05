'use client';

import { useAuth } from '@/contexts/AuthContext';
import { supabaseConfigured } from '@/lib/supabase';

export default function ConfigNotice() {
  const { authError } = useAuth();
  if (!supabaseConfigured)
    return (
      <div role="alert" className="border-b-2 border-ink bg-sun px-4 py-3 text-center text-sm font-bold">
        Supabase is not connected. Copy <code>.env.example</code> to <code>.env.local</code>, add your project URL and anon key, then restart.
        On a hosting site, add the variables in its Environment settings and redeploy.
      </div>
    );
  if (authError)
    return (
      <div role="alert" className="border-b-2 border-ink bg-coral px-4 py-3 text-center text-sm font-bold text-white">
        You signed in, but the BijakKidz server did not accept it: {authError} Check NEXT_PUBLIC_API_URL on the website and
        SUPABASE_URL, SUPABASE_SECRET_KEY and CLIENT_URL on the server.
      </div>
    );
  return null;
}
