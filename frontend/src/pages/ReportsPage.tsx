import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/StatCard";
import { TablePagination } from "@/components/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import { DollarSign, ShoppingCart, CreditCard, Banknote } from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { useSalesReportQuery, getDefaultReportRange } from "@/api/reportsApi";
import { useProductsQuery } from "@/api/productsApi";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CHART_COLORS = [
  "hsl(221, 83%, 53%)",
  "hsl(142, 71%, 45%)",
  "hsl(262, 83%, 58%)",
  "hsl(38, 92%, 50%)",
  "hsl(199, 89%, 48%)",
];

const ReportsPage = () => {
  const [range, setRange] = useState(() => getDefaultReportRange());
  const [fromInput, setFromInput] = useState(range.from);
  const [toInput, setToInput] = useState(range.to);

  const {
    data: report,
    isLoading: reportLoading,
    isError: reportError,
    refetch: refetchReport,
  } = useSalesReportQuery(range);
  const { data: products = [], isLoading: productsLoading } =
    useProductsQuery();

  const applyRange = () => {
    if (fromInput && toInput) setRange({ from: fromInput, to: toInput });
  };

  const summary = report?.summary ?? { totalRevenue: 0, transactionCount: 0 };
  const daily = report?.daily ?? [];
  const paymentBreakdown = report?.paymentBreakdown ?? [];
  const salesList = report?.sales ?? [];

  const paymentPieData = useMemo(
    () =>
      paymentBreakdown.map((p) => ({
        name: p.method === "telebirr" ? "Telebirr" : "Cash",
        value: p.revenue,
      })),
    [paymentBreakdown],
  );

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + p.stock;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  const stockStatusData = useMemo(() => {
    const low = products.filter((p) => p.stock <= p.minStock).length;
    const normal = products.length - low;
    return [
      { name: "Normal", value: normal },
      { name: "Low Stock", value: low },
    ];
  }, [products]);

  const txPagination = usePagination(salesList, 10);
  const inventoryRows = useMemo(
    () => [...products].sort((a, b) => Number(b.id) - Number(a.id)),
    [products],
  );
  const inventoryPagination = usePagination(inventoryRows, 10);

  const loading = reportLoading;
  const showCharts = !loading && report;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Date range */}
      <div className="panel-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex items-center gap-2">
            <Label
              htmlFor="report-from"
              className="whitespace-nowrap text-xs font-medium text-muted-foreground"
            >
              From
            </Label>
            <Input
              id="report-from"
              type="date"
              value={fromInput}
              onChange={(e) => setFromInput(e.target.value)}
              className="w-[150px] rounded-xl bg-background/80"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="report-to"
              className="whitespace-nowrap text-xs font-medium text-muted-foreground"
            >
              To
            </Label>
            <Input
              id="report-to"
              type="date"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              className="w-[150px] rounded-xl bg-background/80"
            />
          </div>
          <Button onClick={applyRange} className="rounded-xl" size="sm">
            Apply
          </Button>
        </div>
      </div>

      {reportError && (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-8">
          <p className="text-sm text-muted-foreground">Failed to load report</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchReport()}
            className="rounded-xl"
          >
            Retry
          </Button>
        </div>
      )}

      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[88px] rounded-2xl" />
          ))}
        </div>
      )}

      {showCharts && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Revenue"
              value={`${summary.totalRevenue.toLocaleString()} ETB`}
              icon={DollarSign}
              variant="success"
            />
            <StatCard
              title="Transactions"
              value={summary.transactionCount}
              icon={ShoppingCart}
            />
            <StatCard
              title="Cash"
              value={`${(paymentBreakdown.find((p) => p.method === "cash")?.revenue ?? 0).toLocaleString()} ETB`}
              icon={Banknote}
            />
            <StatCard
              title="Telebirr"
              value={`${(paymentBreakdown.find((p) => p.method === "telebirr")?.revenue ?? 0).toLocaleString()} ETB`}
              icon={CreditCard}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-panel p-6">
              <h3 className="text-sm font-semibold text-foreground mb-5">
                Daily Revenue
              </h3>
              {daily.length === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  No sales in this period
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart
                    data={daily}
                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(value: number) => [
                        `${Number(value).toLocaleString()} ETB`,
                        "Revenue",
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid hsl(var(--border))",
                        boxShadow: "0 4px 12px rgb(0 0 0 / 0.05)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(142, 71%, 45%)"
                      strokeWidth={3}
                      dot={{
                        r: 5,
                        fill: "hsl(142, 71%, 45%)",
                        strokeWidth: 2,
                        stroke: "white",
                      }}
                      name="Revenue"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card-panel p-6">
              <h3 className="text-sm font-semibold text-foreground mb-5">
                Payment Method
              </h3>
              {paymentPieData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  No sales in this period
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={paymentPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {paymentPieData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={CHART_COLORS[i % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [
                        `${Number(value).toLocaleString()} ETB`,
                        "Revenue",
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid hsl(var(--border))",
                        boxShadow: "0 4px 12px rgb(0 0 0 / 0.05)",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card-panel p-6">
              <h3 className="text-sm font-semibold text-foreground mb-5">
                Inventory by Category
              </h3>
              {productsLoading ? (
                <Skeleton className="h-[280px] w-full rounded-xl" />
              ) : categoryData.length === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  No products
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {categoryData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={CHART_COLORS[i % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid hsl(var(--border))",
                        boxShadow: "0 4px 12px rgb(0 0 0 / 0.05)",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card-panel p-6">
              <h3 className="text-sm font-semibold text-foreground mb-5">
                Stock Status
              </h3>
              {productsLoading ? (
                <Skeleton className="h-[280px] w-full rounded-xl" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={stockStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      <Cell fill="hsl(142, 71%, 45%)" />
                      <Cell fill="hsl(0, 84%, 60%)" />
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid hsl(var(--border))",
                        boxShadow: "0 4px 12px rgb(0 0 0 / 0.05)",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <Tabs defaultValue="sales">
            <TabsList>
              <TabsTrigger value="sales">Sales Report</TabsTrigger>
              <TabsTrigger value="inventory">Inventory Report</TabsTrigger>
            </TabsList>

            <TabsContent value="sales" className="mt-4">
              <div className="card-panel">
                <div className="table-wrapper-scroll">
                  <table className="data-table">
                    <colgroup>
                      <col className="w-[34%]" />
                      <col className="w-[16%]" />
                      <col className="w-[18%]" />
                      <col className="w-[16%]" />
                      <col className="w-[16%]" />
                    </colgroup>
                    <thead>
                      <tr>
                        <th>Sales Report (What Sold)</th>
                        <th>Payment</th>
                        <th className="data-table-number">Unit Price</th>
                        <th className="data-table-number">Qty</th>
                        <th className="data-table-number">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesList.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-8 text-center text-muted-foreground"
                          >
                            No transactions in this period
                          </td>
                        </tr>
                      ) : (
                        txPagination.paginatedItems.flatMap((tx) => {
                          if (!tx.items.length) {
                            return [
                              <tr key={`${tx.id}-no-item`}>
                                <td className="text-muted-foreground">
                                  <p className="font-semibold text-foreground">Sale #{tx.id}</p>
                                  <p className="text-xs text-muted-foreground">{tx.date}</p>
                                </td>
                                <td>
                                  <Badge
                                    variant="secondary"
                                    className="capitalize text-[10px] font-semibold"
                                  >
                                    {tx.paymentMethod}
                                  </Badge>
                                </td>
                                <td className="data-table-number">—</td>
                                <td className="data-table-number">—</td>
                                <td className="data-table-number font-semibold">
                                  {Number(tx.total).toLocaleString()} ETB
                                </td>
                              </tr>,
                            ];
                          }
                          return tx.items.map((item, idx) => (
                            <tr key={`${tx.id}-${item.productId}-${idx}`}>
                              <td className="text-muted-foreground">
                                <p className="font-semibold text-foreground">{item.productName}</p>
                                <p className="text-xs text-muted-foreground">{tx.date}</p>
                              </td>
                              <td>
                                <Badge
                                  variant="secondary"
                                  className="capitalize text-[10px] font-semibold"
                                >
                                  {tx.paymentMethod}
                                </Badge>
                              </td>
                              <td className="data-table-number">
                                {Number(item.unitPrice).toLocaleString()} ETB
                              </td>
                              <td className="data-table-number">{item.quantity}</td>
                              <td className="data-table-number font-semibold">
                                {Number(item.subtotal).toLocaleString()} ETB
                              </td>
                            </tr>
                          ));
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                {salesList.length > 0 && (
                  <div className="px-4 pb-3">
                    <TablePagination
                      currentPage={txPagination.currentPage}
                      totalPages={txPagination.totalPages}
                      totalItems={salesList.length}
                      itemsPerPage={10}
                      onPageChange={txPagination.goToPage}
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="inventory" className="mt-4">
              <div className="card-panel">
                <div className="table-wrapper-scroll">
                  <table className="data-table">
                    <colgroup>
                      <col className="w-[44%]" />
                      <col className="w-[16%]" />
                      <col className="w-[16%]" />
                      <col className="w-[24%]" />
                    </colgroup>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th className="data-table-number">Stock</th>
                        <th className="data-table-number">Min</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryPagination.paginatedItems.map((p) => {
                        const isLow = p.stock <= p.minStock;
                        return (
                          <tr key={p.id}>
                            <td className="font-semibold">{p.name}</td>
                            <td className="data-table-number">{p.stock}</td>
                            <td className="data-table-number text-muted-foreground">
                              {p.minStock}
                            </td>
                            <td>
                              <span
                                className={
                                  isLow ? "status-danger" : "status-normal"
                                }
                              >
                                {isLow ? "Low Stock" : "Normal"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 pb-3">
                  <TablePagination
                    currentPage={inventoryPagination.currentPage}
                    totalPages={inventoryPagination.totalPages}
                    totalItems={inventoryRows.length}
                    itemsPerPage={10}
                    onPageChange={inventoryPagination.goToPage}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
