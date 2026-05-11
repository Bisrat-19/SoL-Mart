import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { Supplier } from '@/types';
import { queryKeys } from './queryKeys';

export const suppliersQueryFn = async (): Promise<Supplier[]> => {
  const result = await api.suppliersList();
  if (!result) throw new Error('Failed to fetch suppliers');
  return result.suppliers;
};

export function useSuppliersQuery() {
  return useQuery({
    queryKey: queryKeys.suppliers.all,
    queryFn: suppliersQueryFn,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useSupplierQuery(id: string | null) {
  return useQuery({
    queryKey: queryKeys.suppliers.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null;
      const s = await api.supplierGet(id);
      if (!s) throw new Error('Supplier not found');
      return s;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

export function useCreateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; phone: string; email?: string; address?: string }) =>
      api.supplierCreate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
    },
  });
}

export function useUpdateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof api.supplierUpdate>[1];
    }) => api.supplierUpdate(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.detail(variables.id) });
    },
  });
}

export function useDeleteSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.supplierDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
    },
  });
}
