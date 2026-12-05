import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { ApiResult } from '@/types';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/+$/, '');

export type ApiResponse<T> = ApiResult<T> & { status: number };

// Calls the BijakKidz API with the signed-in person's Supabase token.
// Never throws: network and server problems come back as { success: false, message }.
export async function request<T>(method: string, path: string, body?: unknown): Promise<ApiResponse<T>> {
  try {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (supabaseConfigured) {
      const { data } = await supabase.auth.getSession();
      if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
    }
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as Partial<ApiResult<T>> | null;
    return {
      status: res.status,
      success: res.ok && json?.success !== false,
      message: json?.message ?? (res.ok ? 'OK' : 'Something went wrong. Please try again.'),
      data: json?.data,
    };
  } catch {
    return { status: 0, success: false, message: 'Cannot reach the server. Check your connection and try again.' };
  }
}
