import { memo, useMemo, useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Menu, Check, Package, History, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProductsQuery } from '@/api/productsApi';
import { useNotificationsQuery } from '@/api/notificationsApi';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const PAGE_HEADERS: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: "Welcome back. Here's what's happening today." },
  '/sales': { title: 'Sales', subtitle: 'Point of sale' },
  '/products': { title: 'Products', subtitle: 'Manage supermarket product catalog' },
  '/inventory': { title: 'Inventory', subtitle: 'Track and manage stock levels' },
  '/suppliers': { title: 'Suppliers', subtitle: 'Manage product suppliers' },
  '/reports': { title: 'Reports', subtitle: 'Sales and inventory analytics' },
  '/users': { title: 'User Management', subtitle: 'Manage system users and roles' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account information' },
};

const NOTIF_READ_KEY = 'smis_notif_read';

function getReadIds(userId: string): Set<string> {
  try {
    const raw = localStorage.getItem(`${NOTIF_READ_KEY}_${userId}`);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function setReadIds(userId: string, ids: Set<string>) {
  localStorage.setItem(`${NOTIF_READ_KEY}_${userId}`, JSON.stringify([...ids]));
}

interface AppHeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebarCollapse?: () => void;
}

type LowStockItem = {
  id: string;
  productId: string;
  title: string;
  message: string;
  stock: number;
  minStock: number;
  createdAt: Date;
};

export const AppHeader = memo(
  ({ onToggleSidebar, sidebarCollapsed, onToggleSidebarCollapse }: AppHeaderProps) => {
  const location = useLocation();
  const { user } = useAuth();
  const pageHeader = PAGE_HEADERS[location.pathname];
  const [now, setNow] = useState(() => new Date());
  const { data: products = [] } = useProductsQuery();
  const { data: historyItems = [] } = useNotificationsQuery({ limit: 30 });

  const [readIds, setReadIdsState] = useState<Set<string>>(() => (user ? getReadIds(user.id) : new Set()));

  useEffect(() => {
    if (user) setReadIdsState(getReadIds(user.id));
  }, [user?.id]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const lowStockItems = useMemo<LowStockItem[]>(() => {
    return products
      .filter((p) => p.stock <= p.minStock)
      .map((p) => ({
        id: `low-${p.id}`,
        productId: p.id,
        title: p.name,
        message: `Only ${p.stock} left (min: ${p.minStock})`,
        stock: p.stock,
        minStock: p.minStock,
        createdAt: new Date(),
      }));
  }, [products]);

  const unreadCount = useMemo(() => lowStockItems.filter((n) => !readIds.has(n.id)).length, [lowStockItems, readIds]);

  const markAsRead = useCallback(
    (id: string) => {
      if (!user) return;
      const next = new Set(readIds).add(id);
      setReadIdsState(next);
      setReadIds(user.id, next);
    },
    [user, readIds]
  );

  const markAllAsRead = useCallback(() => {
    if (!user) return;
    const next = new Set(lowStockItems.map((n) => n.id));
    setReadIdsState(next);
    setReadIds(user.id, next);
  }, [user, lowStockItems]);

  const formatTime = (date: Date) => {
    const diff = (Date.now() - date.getTime()) / 60000;
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${Math.floor(diff)}m ago`;
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/50 bg-card/85 px-4 shadow-sm shadow-black/[0.03] backdrop-blur-xl md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="shrink-0 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
        {sidebarCollapsed && onToggleSidebarCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebarCollapse}
            className="hidden shrink-0 lg:inline-flex"
            aria-label="Expand sidebar"
          >
            <PanelLeft className="h-5 w-5" />
          </Button>
        )}
        {pageHeader && (
          <div className="hidden min-w-0 flex-1 md:block">
            <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
              {pageHeader.title}
            </h1>
            <p className="truncate text-xs text-muted-foreground/90">
              {pageHeader.subtitle}
            </p>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground lg:block">
          {now.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
          {' · '}
          {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative h-9 w-9">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between px-4 py-3">
              <h3 className="text-sm font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-primary hover:text-primary"
                  onClick={markAllAsRead}
                >
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Mark all as read
                </Button>
              )}
            </div>
            <Separator />
            <Tabs defaultValue="alerts" className="w-full">
              <TabsList className="w-full rounded-none border-b bg-transparent p-0 h-9">
                <TabsTrigger value="alerts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs">
                  Low stock
                </TabsTrigger>
                <TabsTrigger value="history" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs">
                  History
                </TabsTrigger>
              </TabsList>
              <TabsContent value="alerts" className="mt-0">
                <ScrollArea className="max-h-[280px]">
                  {lowStockItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
                      <div className="rounded-full bg-muted p-3">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium">All good</p>
                      <p className="text-xs text-muted-foreground">All items are well stocked</p>
                    </div>
                  ) : (
                    <ul className="py-1">
                      {lowStockItems.map((n) => {
                        const isRead = readIds.has(n.id);
                        return (
                          <li
                            key={n.id}
                            className={cn(
                              'group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50',
                              isRead && 'opacity-70'
                            )}
                          >
                            <div className="mt-0.5 rounded-full bg-muted p-1.5 shrink-0">
                              <Package className="h-3.5 w-3.5 text-muted-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className={cn('text-sm font-medium', isRead && 'text-muted-foreground')}>
                                {n.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                              <p className="text-[10px] text-muted-foreground mt-1">
                                {formatTime(n.createdAt)}
                              </p>
                            </div>
                            <div className="shrink-0">
                              {isRead ? (
                                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                                  <Check className="h-3 w-3" /> Read
                                </span>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs text-primary"
                                  onClick={() => markAsRead(n.id)}
                                >
                                  Mark as read
                                </Button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="history" className="mt-0">
                <ScrollArea className="max-h-[280px]">
                  {historyItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
                      <div className="rounded-full bg-muted p-3">
                        <History className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium">No history yet</p>
                      <p className="text-xs text-muted-foreground">Sales and product updates appear here with time sent</p>
                    </div>
                  ) : (
                    <ul className="py-1">
                      {historyItems.map((h) => (
                        <li key={h.id} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
                          <div className="mt-0.5 rounded-full bg-muted p-1.5 shrink-0">
                            <History className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">{h.message}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">Sent: {h.sentAt}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
});

AppHeader.displayName = 'AppHeader';
