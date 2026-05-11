import { useQuery, keepPreviousData } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type { NotificationItem } from '@/lib/api';
import { queryKeys } from './queryKeys';

export function notificationsListQueryFn(params?: { limit?: number }): Promise<NotificationItem[]> {
  return api.notificationsList(params ?? { limit: 50 }).then((r) => (r ? r.notifications : []));
}

export function useNotificationsQuery(params?: { limit?: number }) {
  return useQuery({
    queryKey: queryKeys.notifications.all(params),
    queryFn: () => notificationsListQueryFn(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
