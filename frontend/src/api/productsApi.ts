import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { Product } from '@/types';
import { queryKeys } from './queryKeys';

export const productsQueryFn = async (): Promise<Product[]> => {
  const result = await api.productsList();
  if (!result) throw new Error('Failed to fetch products');
  return result.products;
};

export function useProductsQuery() {
  return useQuery({
    queryKey: queryKeys.products.all,
    queryFn: productsQueryFn,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useProductQuery(id: string | null) {
  return useQuery({
    queryKey: queryKeys.products.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null;
      const p = await api.productGet(id);
      if (!p) throw new Error('Product not found');
      return p;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof api.productCreate>[0]) => api.productCreate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof api.productUpdate>[1];
    }) => api.productUpdate(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(variables.id) });
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.productDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}
