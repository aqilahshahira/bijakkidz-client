'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { authApi } from '@/services/authApi';
import { userApi } from '@/services/userApi';
import type { ApiResult, AppUser, Credentials, OnboardingInput, SignUpInput } from '@/types';

interface AuthState {
  user: AppUser | null;
  loading: boolean;
  // Set when you are signed in with Supabase but the BijakKidz server did not accept it.
  authError: string | null;
  login: (input: Credentials) => Promise<ApiResult<AppUser>>;
  // Succeeds without a user when Supabase is waiting for the person to confirm their email.
  register: (input: SignUpInput) => Promise<ApiResult<AppUser>>;
  signInWithGoogle: () => Promise<ApiResult>;
  // The welcome form shown once after sign-up (name, student or teacher, school level).
  completeOnboarding: (input: OnboardingInput) => Promise<ApiResult<AppUser>>;
  logout: () => Promise<void>;
  // Reloads hearts, coins and XP from the server (after a quiz, or when a heart is due).
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return;
    // Fires on page load (including the return from Google), sign-in and sign-out.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        setUser(null);
        setAuthError(null);
        setLoading(false);
        return;
      }
      if (event === 'TOKEN_REFRESHED') return;
      // Supabase asks callbacks not to call back into its client directly, so hop out first.
      setTimeout(() => {
        authApi.getCurrentUserResult().then((current) => {
          setUser(current.user);
          setAuthError(current.error);
          setLoading(false);
        });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const remember = (result: ApiResult<AppUser>) => {
    if (result.success && result.data) setUser(result.data);
    return result;
  };

  const value: AuthState = {
    user,
    loading,
    authError,
    login: async (input) => remember(await authApi.login(input)),
    register: async (input) => remember(await authApi.register(input)),
    signInWithGoogle: () => authApi.signInWithGoogle(),
    completeOnboarding: async (input) => remember(await userApi.completeOnboarding(input)),
    refresh: async () => {
      const current = await authApi.getCurrentUser();
      if (current) setUser(current);
    },
    logout: async () => {
      await authApi.logout();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>.');
  return ctx;
}
