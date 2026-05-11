import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const variantConfig: Record<string, { bg: string; text: string; ring: string }> = {
  default: { bg: 'bg-primary/10', text: 'text-primary', ring: 'ring-primary/20' },
  success: { bg: 'bg-success/10', text: 'text-success', ring: 'ring-success/20' },
  warning: { bg: 'bg-warning/10', text: 'text-warning', ring: 'ring-warning/20' },
  danger: { bg: 'bg-destructive/10', text: 'text-destructive', ring: 'ring-destructive/20' },
};

export const StatCard = ({ title, value, icon: Icon, trend, variant = 'default' }: StatCardProps) => {
  const v = variantConfig[variant];
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          {trend && <p className="text-xs font-medium text-muted-foreground">{trend}</p>}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${v.bg} ${v.text} ring-1 ${v.ring}`}>
          <Icon className="h-5 w-5 opacity-95" />
        </div>
      </div>
    </div>
  );
};
