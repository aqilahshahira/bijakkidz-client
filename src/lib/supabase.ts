import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && key);

// Only used from the browser (effects and event handlers). When the env vars are missing the app shows a banner instead.
export const supabase = supabaseConfigured
  ? createClient(url as string, key as string, { auth: { flowType: 'pkce' } })
  : (undefined as never);
