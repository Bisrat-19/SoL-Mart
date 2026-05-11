import { useQuery, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { SaleListItem } from '@/lib/api';
import { queryKeys } from './queryKeys';

export type SalesListParams = { limit?: number; from?: string; to?: string };

export async function salesListQueryFn(params?: SalesListParams): Promise<SaleListItem[]> {
  const result = await api.salesList(params ?? { limit: 50 });
  if (!result) throw new Error('Failed to fetch sales');
  return result.sales;
}

export function useSalesQuery(params?: SalesListParams) {
  return useQuery({
    queryKey: queryKeys.sales.list(params),
    queryFn: () => salesListQueryFn(params),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}
