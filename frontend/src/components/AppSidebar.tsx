import { NavLink } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROLE_LABELS } from '@/types';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  Truck,
  BarChart3,
  Users,
  UserCircle,
  LogOut,
  Store,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
  roles?: UserRole[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Sales', to: '/sales', icon: ShoppingCart },
  { label: 'Products', to: '/products', icon: Package, roles: ['admin', 'inventory_manager'] },
  { label: 'Inventory', to: '/inventory', icon: Warehouse, roles: ['admin', 'inventory_manager'] },
  { label: 'Suppliers', to: '/suppliers', icon: Truck, roles: ['admin', 'inventory_manager'] },
  { label: 'Reports', to: '/reports', icon: BarChart3, roles: ['admin'] },
  { label: 'Users', to: '/users', icon: Users, roles: ['admin'] },
  { label: 'Profile', to: '/profile', icon: UserCircle },
];

interface AppSidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export const AppSidebar = ({ open, onClose, collapsed, onToggleCollapsed }: AppSidebarProps) => {
  const { user, hasAccess, logout } = useAuth();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'group relative flex items-center gap-3 overflow-hidden rounded-xl text-sm font-medium transition-all duration-200',
      collapsed ? 'lg:justify-center lg:px-0 lg:py-2.5' : 'px-3 py-2.5',
      isActive
        ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20 lg:shadow-sidebar-primary/30'
        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/80 hover:text-sidebar-foreground',
      isActive &&
        'before:absolute before:left-0 before:top-1/2 before:h-7 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-sidebar-primary-foreground/90 lg:before:hidden'
    );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[min(17rem,85vw)] flex-col border-r border-sidebar-border/60 bg-sidebar text-sidebar-foreground shadow-2xl shadow-black/25 transition-[transform,width] duration-300 ease-out lg:static lg:translate-x-0 lg:shadow-xl lg:shadow-black/10',
          collapsed ? 'lg:w-[4.75rem]' : 'lg:w-64',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_0%_0%,hsl(var(--sidebar-primary)/0.14),transparent_50%),radial-gradient(ellipse_90%_60%_at_100%_100%,hsl(173_58%_39%/0.08),transparent_45%)]"
          aria-hidden
        />

        <div className="relative flex h-[4.25rem] shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/50 px-3 sm:px-4">
          <div
            className={cn(
              'flex min-w-0 flex-1 items-center gap-3',
              collapsed && 'lg:flex-none lg:justify-center'
            )}
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 via-cyan-500 to-[hsl(var(--sidebar-primary))] shadow-lg shadow-teal-900/40 ring-2 ring-white/10">
              <Store className="h-[1.15rem] w-[1.15rem] text-white drop-shadow-sm" />
            </div>
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <span className="block truncate text-[0.95rem] font-bold tracking-tight text-sidebar-foreground">
                SoL Mart
              </span>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-teal-300/80">SMIS</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onToggleCollapsed}
              className="hidden h-9 w-9 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-9 w-9 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <nav className="relative flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-2.5 py-4 sm:px-3">
          <p
            className={cn(
              'mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-sidebar-foreground/30',
              collapsed && 'lg:sr-only'
            )}
          >
            Menu
          </p>
          {navItems
            .filter((item) => !item.roles || hasAccess(item.roles))
            .map((item) => {
              const link = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/dashboard'}
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <item.icon
                    className={cn(
                      'h-[1.05rem] w-[1.05rem] shrink-0 transition-transform duration-200 group-hover:scale-110',
                      collapsed && 'lg:mx-auto'
                    )}
                  />
                  <span className={cn('truncate', collapsed && 'lg:sr-only')}>{item.label}</span>
                </NavLink>
              );

              return collapsed ? (
                <Tooltip key={item.to} delayDuration={200}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right" sideOffset={10} className="hidden border-border/80 bg-popover font-medium lg:block">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              ) : (
                link
              );
            })}
        </nav>

        <div className="relative space-y-1.5 border-t border-sidebar-border/50 p-2.5 sm:p-3">
          {user && (
            <div
              className={cn(
                'flex items-center gap-3 rounded-xl border border-sidebar-border/40 bg-sidebar-accent/40 px-2.5 py-2 backdrop-blur-sm',
                collapsed && 'lg:justify-center lg:px-0 lg:py-2'
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sidebar-accent to-sidebar-border text-xs font-bold uppercase text-sidebar-accent-foreground ring-2 ring-sidebar-primary/25">
                {user.username.charAt(0)}
              </div>
              <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
                <p className="truncate text-sm font-semibold text-sidebar-foreground">
                  {user.displayName?.trim() || user.username}
                </p>
                <p className="text-[11px] text-sidebar-foreground/45">{ROLE_LABELS[user.role]}</p>
              </div>
            </div>
          )}
          {collapsed ? (
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/55 transition-all hover:bg-destructive/15 hover:text-destructive lg:justify-center lg:px-2"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="lg:sr-only">Sign Out</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10} className="hidden lg:block">
                Sign out
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/55 transition-all hover:bg-destructive/15 hover:text-destructive"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
