import { useMemo } from "react";
import { Package, DollarSign, AlertTriangle, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/TablePagination";
import { useProductsQuery } from "@/api/productsApi";
import { useSalesQuery } from "@/api/salesApi";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 5;

const todayStr = () => new Date().toISOString().slice(0, 10);

const DashboardPage = () => {
  const today = todayStr();
  const { data: products = [], isLoading: productsLoading } =
    useProductsQuery();
  const { data: todaySales = [], isLoading: salesLoading } = useSalesQuery({
    limit: 100,
    from: today,
    to: today,
  });

  const todayRevenue = useMemo(
    () => todaySales.reduce((sum, s) => sum + s.total, 0),
    [todaySales],
  );
  const lowStock = useMemo(
    () => products.filter((p) => p.stock <= p.minStock),
    [products],
  );

  const txPagination = usePagination(todaySales, PAGE_SIZE);
  const lowStockPagination = usePagination(lowStock, PAGE_SIZE);

  const loading = productsLoading || salesLoading;

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[88px] rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-6 py-4">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
            <div className="space-y-3 p-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          </div>
          <div className="card-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-6 py-4">
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-3 p-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={Package}
        />
        <StatCard
          title="Today's Sales"
          value={todaySales.length}
          icon={TrendingUp}
          variant="success"
        />
        <StatCard
          title="Low Stock Items"
          value={lowStock.length}
          icon={AlertTriangle}
          variant={lowStock.length > 0 ? "danger" : "default"}
        />
        <StatCard
          title="Today's Revenue"
          value={`${todayRevenue.toLocaleString()} ETB`}
          icon={DollarSign}
          variant="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Transactions */}
        <div className="card-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-6 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Today&apos;s Transactions
            </h2>
            <Badge variant="secondary" className="text-[10px] font-semibold">
              {todaySales.length} today
            </Badge>
          </div>
          <div className="w-full overflow-x-hidden">
            <table className="data-table data-table-cols-4 w-full">
              <colgroup>
                <col />
                <col />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Time</th>
                  <th className="text-right">Total</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {todaySales.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      No transactions today
                    </td>
                  </tr>
                ) : (
                  txPagination.paginatedItems.map((tx) => (
                    <tr key={tx.id}>
                      <td className="font-mono text-xs font-semibold text-foreground/90">{tx.id}</td>
                      <td className="text-muted-foreground">
                        {tx.date.split(" ")[1] ?? tx.date}
                      </td>
                       <td className="data-table-number font-semibold text-foreground/95">
                         {tx.total.toLocaleString()} ETB
                       </td>
                      <td>
                        <Badge
                          variant="secondary"
                          className="capitalize text-[10px] font-semibold"
                        >
                          {tx.paymentMethod}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {todaySales.length > 0 && (
            <div className="px-4 pb-3">
              <TablePagination
                currentPage={txPagination.currentPage}
                totalPages={txPagination.totalPages}
                totalItems={todaySales.length}
                itemsPerPage={PAGE_SIZE}
                onPageChange={txPagination.goToPage}
              />
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="card-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-6 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Low Stock Alerts
            </h2>
            {lowStock.length > 0 && (
              <span className="status-danger">{lowStock.length} items</span>
            )}
          </div>
          <div className="divide-y">
            {lowStock.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                All items are well stocked ✓
              </p>
            ) : (
              lowStockPagination.paginatedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-muted/40"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.category}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="status-danger">{item.stock} in stock</span>
                    <p className="text-[11px] text-muted-foreground">
                      Min: {item.minStock}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          {lowStock.length > 0 && (
            <div className="px-4 pb-3">
              <TablePagination
                currentPage={lowStockPagination.currentPage}
                totalPages={lowStockPagination.totalPages}
                totalItems={lowStock.length}
                itemsPerPage={PAGE_SIZE}
                onPageChange={lowStockPagination.goToPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
