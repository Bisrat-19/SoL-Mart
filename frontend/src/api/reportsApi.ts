import { useQuery, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { SalesReportResponse } from '@/lib/api';
import { queryKeys } from './queryKeys';

function defaultDateRange(): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 30);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function getDefaultReportRange(): { from: string; to: string } {
  return defaultDateRange();
}

export function useSalesReportQuery(params: { from: string; to: string } | null) {
  return useQuery({
    queryKey: queryKeys.reports.sales(params ?? { from: '', to: '' }),
    queryFn: () => api.reportsSales(params!),
    enabled: !!params?.from && !!params?.to,
    staleTime: 2 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
