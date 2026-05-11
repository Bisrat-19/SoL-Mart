import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getToken, getApiBase } from '@/lib/api';
import { queryKeys } from '@/api/queryKeys';

/**
 * Subscribes to SSE notification stream when user is logged in.
 * On "refresh" event, invalidates products and sales so UI (e.g. notification bell) updates in real time.
 */
export function useNotificationStream() {
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const base = getApiBase();
    const url = `${base}/api/notifications/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.addEventListener('refresh', () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all({}) });
    });

    es.addEventListener('connected', () => {
      // Optional: could refetch once on connect
    });

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
      // Refetch so UI is still up to date if SSE dropped
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [queryClient]);
}
