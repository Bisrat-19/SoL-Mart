import { useState, memo, useCallback, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { queryKeys } from '@/api/queryKeys';
import { usersQueryFn } from '@/api/usersApi';
import { suppliersQueryFn } from '@/api/suppliersApi';
import { productsQueryFn } from '@/api/productsApi';
import { salesListQueryFn } from '@/api/salesApi';
import { notificationsListQueryFn } from '@/api/notificationsApi';
import { useNotificationStream } from '@/hooks/useNotificationStream';
import { AppHeader } from '@/components/AppHeader';
import { AppSidebar } from '@/components/AppSidebar';

const SIDEBAR_COLLAPSED_KEY = 'smis_sidebar_collapsed';

export const DashboardLayout = memo(() => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const handleClose = useCallback(() => setSidebarOpen(false), []);
  const handleToggleMobile = useCallback(() => setSidebarOpen((o) => !o), []);

  useEffect(() => {
    try {
      if (localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1') {
        setSidebarCollapsed(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const handleToggleCollapsed = useCallback(() => {
    setSidebarCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  useNotificationStream();

  useEffect(() => {
    const role = user?.role;
    if (!role) return;

    queryClient.prefetchQuery({ queryKey: queryKeys.products.all, queryFn: productsQueryFn });
    queryClient.prefetchQuery({ queryKey: queryKeys.notifications.all({}), queryFn: () => notificationsListQueryFn({ limit: 50 }) });

    if (role === 'admin' || role === 'cashier') {
      queryClient.prefetchQuery({ queryKey: queryKeys.sales.list({}), queryFn: () => salesListQueryFn({ limit: 50 }) });
    }
    if (role === 'admin') {
      queryClient.prefetchQuery({ queryKey: queryKeys.users.all, queryFn: usersQueryFn });
    }
    if (role === 'admin' || role === 'inventory_manager') {
      queryClient.prefetchQuery({ queryKey: queryKeys.suppliers.all, queryFn: suppliersQueryFn });
    }
  }, [user?.role, queryClient]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar
        open={sidebarOpen}
        onClose={handleClose}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={handleToggleCollapsed}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          onToggleSidebar={handleToggleMobile}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebarCollapse={handleToggleCollapsed}
        />
        <main className="content-area flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1400px] animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
});

DashboardLayout.displayName = 'DashboardLayout';
