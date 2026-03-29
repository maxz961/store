'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AUTH_QUERY_KEY, authQueryFn } from '@/lib/queries/auth';
import type { AuthUser } from '@/lib/queries/auth';


export type { AuthUser };

export const useAuth = () => {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: () => authQueryFn(false),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const logout = async () => {
    try {
      await api.get('/auth/logout');
    } catch {
      // cookie may already be cleared
    }
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    window.location.href = '/';
  };

  const login = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
    window.location.href = `${apiUrl}/api/auth/google`;
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  };

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isManager: user?.role === 'MANAGER' || user?.role === 'ADMIN',
    login,
    logout,
    invalidate,
  };
};
