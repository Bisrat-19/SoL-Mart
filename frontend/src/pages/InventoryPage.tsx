import { useState, useMemo } from "react";
import { useProductsQuery, useUpdateProductMutation } from "@/api/productsApi";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/TablePagination";
import { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, PackagePlus } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const InventoryPage = () => {
  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useProductsQuery();
  const updateProduct = useUpdateProductMutation();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "low">("all");
  const [restockTarget, setRestockTarget] = useState<{
    product: Product;
    qty: number;
  } | null>(null);

  const filtered = useMemo(() => {
    let result = products;
    if (search)
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()),
      );
    if (filterStatus === "low")
      result = result.filter((p) => p.stock <= p.minStock);
    return result;
  }, [products, search, filterStatus]);

  const { currentPage, totalPages, paginatedItems, goToPage } = usePagination(
    filtered,
    10,
  );
  const updating = updateProduct.isPending;

  const handleRestock = async () => {
    if (!restockTarget || (restockTarget.qty ?? 0) < 1) {
      toast.error("Enter a quantity to add");
      return;
    }
    const { product, qty } = restockTarget;
    try {
      const updated = await updateProduct.mutateAsync({
        id: product.id,
        payload: { stock: product.stock + qty },
      });
      if (updated) {
        toast.success(
          `Stock updated for ${product.name}. New stock: ${updated.stock}`,
        );
        setRestockTarget(null);
      }
    } catch {
      toast.error("Failed to update stock");
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <p className="text-sm text-muted-foreground">
          Failed to load inventory
        </p>
        <Button
          variant="outline"
          onClick={() => refetch()}
          className="rounded-xl"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="panel-surface p-4 sm:p-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by product or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl bg-background/80 pl-9"
            />
          </div>
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as "all" | "low")}
          >
            <SelectTrigger className="w-44 rounded-xl bg-background/80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Items</SelectItem>
              <SelectItem value="low">Low Stock Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-wrapper-scroll">
          <table className="data-table">
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[18%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th className="data-table-number">Current Stock</th>
                <th className="data-table-number">Min Level</th>
                <th>Status</th>
                <th className="data-table-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td>
                        <Skeleton className="h-4 w-32" />
                      </td>
                      <td>
                        <Skeleton className="h-5 w-20 rounded-md" />
                      </td>
                      <td>
                        <Skeleton className="h-4 w-12" />
                      </td>
                      <td>
                        <Skeleton className="h-4 w-12" />
                      </td>
                      <td>
                        <Skeleton className="h-5 w-16 rounded-md" />
                      </td>
                      <td>
                        <Skeleton className="h-8 w-24 rounded-lg" />
                      </td>
                    </tr>
                  ))
                : paginatedItems.map((p) => {
                    const isLow = p.stock <= p.minStock;
                    return (
                      <tr key={p.id}>
                        <td className="font-semibold">{p.name}</td>
                        <td>
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-semibold"
                          >
                            {p.category}
                          </Badge>
                        </td>
                        <td className="data-table-number font-semibold">
                          {p.stock}
                        </td>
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
                        <td className="data-table-action">
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            onClick={() =>
                              setRestockTarget({ product: p, qty: 0 })
                            }
                          >
                            <PackagePlus className="mr-1.5 h-3.5 w-3.5" />{" "}
                            Restock
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
      {!isLoading && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={goToPage}
        />
      )}

      <Dialog
        open={!!restockTarget}
        onOpenChange={(v) => !v && setRestockTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restock: {restockTarget?.product.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Current stock: <strong>{restockTarget?.product.stock}</strong>
            </p>
            <div>
              <Label>Quantity to add</Label>
              <Input
                type="number"
                className="mt-1.5 rounded-xl"
                min={1}
                value={restockTarget?.qty ?? ""}
                onChange={(e) =>
                  restockTarget &&
                  setRestockTarget({
                    ...restockTarget,
                    qty:
                      e.target.value === ""
                        ? undefined
                        : Math.max(0, +e.target.value || 0),
                  })
                }
              />
            </div>
            <Button
              onClick={handleRestock}
              className="w-full rounded-xl"
              disabled={
                updating || !restockTarget || (restockTarget.qty ?? 0) < 1
              }
            >
              {updating ? "Updating…" : "Update Stock"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventoryPage;
