import type { ApiResult, AppUser, Role } from '@/types';
import { toAppUser, type ApiUser } from './authApi';
import { request } from './http';

// Admin only: the API refuses everyone else.
export const userApi = {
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
