import type { ApiResult, AppUser, OnboardingInput, Role } from '@/types';
import { toAppUser, type ApiUser } from './authApi';
import { request } from './http';

export const userApi = {
  // The welcome form after sign-up. The server accepts it once per account and never allows admin.
  async completeOnboarding(input: OnboardingInput): Promise<ApiResult<AppUser>> {
    const result = await request<{ user: ApiUser }>('PUT', '/api/users/onboarding', input);
    return result.success && result.data
      ? { success: true, message: result.message, data: toAppUser(result.data.user) }
      : { success: false, message: result.message };
  },

  // Admin only: the API refuses everyone else.
  async listAll(): Promise<AppUser[]> {
    const result = await request<{ users: ApiUser[] }>('GET', '/api/users/all');
    return (result.data?.users ?? []).map(toAppUser);
  },

  async changeRole(id: string, role: Role): Promise<ApiResult<AppUser>> {
    const result = await request<{ user: ApiUser }>('PUT', `/api/users/${encodeURIComponent(id)}/type`, { userType: role });
    return result.success && result.data
      ? { success: true, message: 'Role updated.', data: toAppUser(result.data.user) }
      : { success: false, message: result.message };
  },
};
