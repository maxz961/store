import { api } from '@/lib/api';


export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: 'CUSTOMER' | 'MANAGER' | 'ADMIN';
  createdAt: string;
}

export const AUTH_QUERY_KEY = ['auth', 'me'] as const;

export const authQueryFn = async (server = false): Promise<AuthUser | null> => {
  try {
    if (server) {
      return await api.get<AuthUser>('/auth/me', { server: true });
    }
    return await api.get<AuthUser>('/auth/me');
  } catch {
    return null;
  }
};
