import { supabase } from '@/lib/supabase';
import type { ApiResult, AppUser, Credentials, PlayerStats, Role, SignUpInput } from '@/types';
import { request } from './http';

// The shape the API sends for a person.
export interface ApiUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  provider: string;
  userType: Role;
  isActive: boolean;
  stats: PlayerStats;
  createdAt: string;
}

export const toAppUser = (u: ApiUser): AppUser => ({
  id: u.id, name: u.name, email: u.email, role: u.userType, createdAt: u.createdAt, stats: u.stats,
});

export function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'Email or password is incorrect.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the link.';
  if (m.includes('already registered')) return 'An account with this email already exists.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many attempts. Please wait a moment and try again.';
  if (m.includes('fetch') || m.includes('network')) return 'Cannot reach the server. Check your connection and try again.';
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) return 'Google sign-in is not turned on in Supabase yet.';
  return message;
}

export const authApi = {
  // Asks the API who the signed-in person is (the API checks the token and looks up the role).
  async getCurrentUser(): Promise<AppUser | null> {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return null;
    const result = await request<{ user: ApiUser }>('GET', '/api/auth/me');
    return result.success && result.data ? toAppUser(result.data.user) : null;
  },

  async register({ name, email, password }: SignUpInput): Promise<ApiResult<AppUser>> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() }, emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error) return { success: false, message: friendly(error.message) };
    // Supabase hides whether an email is taken: an existing account comes back with no identities.
    if (data.user && data.user.identities?.length === 0) {
      return { success: false, message: 'An account with this email already exists.' };
    }
    if (!data.session) {
      return { success: true, message: 'Almost there! Check your email and click the link to confirm your account.' };
    }
    const user = await authApi.getCurrentUser();
    return user ? { success: true, message: 'Account created.', data: user } : { success: false, message: 'Could not load your profile.' };
  },

  async login({ email, password }: Credentials): Promise<ApiResult<AppUser>> {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { success: false, message: friendly(error.message) };
    const user = await authApi.getCurrentUser();
    return user ? { success: true, message: 'Logged in.', data: user } : { success: false, message: 'Could not load your profile.' };
  },

  // Sends the browser to Google. When it comes back, the Supabase session is picked up automatically.
  async signInWithGoogle(): Promise<ApiResult> {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/login` },
    });
    return error ? { success: false, message: friendly(error.message) } : { success: true, message: 'Redirecting to Google…' };
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },
};
