import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { User } from '@/types';
import { queryKeys } from './queryKeys';

export const usersQueryFn = async (): Promise<User[]> => {
  const result = await api.usersList();
  if (!result) throw new Error('Failed to fetch users');
  return result.users;
};

export function useUsersQuery() {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: usersQueryFn,
    staleTime: 60 * 1000, // 1 minute cache
    placeholderData: keepPreviousData, // avoid spinner on refetch
  });
}

export function useUserQuery(id: string | null) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null;
      const user = await api.userGet(id);
      if (!user) throw new Error('User not found');
      return user;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { username: string; password: string; role: string; status?: string }) =>
      api.userCreate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof api.userUpdate>[1];
    }) => api.userUpdate(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(variables.id) });
    },
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.userDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}
