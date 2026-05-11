/**
 * Central query keys for React Query cache.
 */
export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  users: {
    all: ['users'] as const,
    detail: (id: string) => ['users', id] as const,
  },
  suppliers: {
    all: ['suppliers'] as const,
    detail: (id: string) => ['suppliers', id] as const,
  },
  products: {
    all: ['products'] as const,
    detail: (id: string) => ['products', id] as const,
  },
  sales: {
    list: (params?: { limit?: number; from?: string; to?: string }) => ['sales', params ?? {}] as const,
  },
  reports: {
    sales: (params: { from: string; to: string }) => ['reports', 'sales', params] as const,
  },
  notifications: {
    all: (params?: { limit?: number }) => ['notifications', params ?? {}] as const,
  },
} as const;
