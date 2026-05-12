import { useState, useMemo } from "react";
import {
  useProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} from "@/api/productsApi";
import { useSuppliersQuery } from "@/api/suppliersApi";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const emptyProduct = (): Partial<Product> & { supplierId?: string } => ({
  name: "",
  category: "",
  supplier: "",
  supplierId: "",
  price: 0,
  stock: 0,
  minStock: 10,
  expiryDate: "",
});

const DEFAULT_CATEGORIES = [
  "Grains",
  "Oils",
  "Essentials",
  "Beverages",
  "Dairy",
  "Bakery",
  "Canned",
];

const ProductsPage = () => {
  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useProductsQuery();
  const { data: suppliers = [] } = useSuppliersQuery();
  const createProduct = useCreateProductMutation();
  const updateProduct = useUpdateProductMutation();
  const deleteProduct = useDeleteProductMutation();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<
    (Partial<Product> & { supplierId?: string }) | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");

  const categoryOptions = useMemo(() => {
    const fromProducts = products.map((p) => p.category).filter(Boolean);
    return [...new Set([...DEFAULT_CATEGORIES, ...fromProducts])].sort();
  }, [products]);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );
  const { currentPage, totalPages, paginatedItems, goToPage } = usePagination(
    filtered,
    10,
  );
  const saving = createProduct.isPending || updateProduct.isPending;

  const openAdd = () => {
    setEditing(emptyProduct());
    setCategorySearch("");
    setDialogOpen(true);
  };
  const openEdit = (p: Product) => {
    setEditing({
      ...p,
      supplierId:
        p.supplierId ?? suppliers.find((s) => s.name === p.supplier)?.id ?? "",
    });
    setCategorySearch(p.category ?? "");
    setDialogOpen(true);
  };
  const setCategory = (value: string) => {
    if (!editing) return;
    setEditing({ ...editing, category: value });
    setCategoryOpen(false);
  };

  const handleSave = async () => {
    if (!editing?.name?.trim() || !editing?.category?.trim()) {
      toast.error("Name and category are required");
      return;
    }
    const supplierId = editing.supplierId?.trim() || editing.supplier;
    if (!supplierId) {
      toast.error("Please select a supplier");
      return;
    }
    const payload = {
      name: editing.name.trim(),
      category: editing.category.trim(),
      supplierId,
      price: Number(editing.price) || 0,
      stock: Math.max(0, Number(editing.stock) || 0),
      minStock: Math.max(0, Number(editing.minStock) ?? 10),
      expiryDate: editing.expiryDate?.trim() || undefined,
    };
    if (editing.id) {
      try {
        const updated = await updateProduct.mutateAsync({
          id: editing.id,
          payload,
        });
        if (updated) {
          toast.success("Product updated");
          setDialogOpen(false);
        }
      } catch {
        toast.error("Failed to update product");
      }
    } else {
      try {
        const created = await createProduct.mutateAsync(payload);
        if (created) {
          toast.success("Product added");
          setDialogOpen(false);
        }
      } catch {
        toast.error("Failed to add product");
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const ok = await deleteProduct.mutateAsync(deleteTarget.id);
      if (ok) {
        toast.success("Product deleted");
        setDeleteTarget(null);
      }
    } catch {
      toast.error("Failed to delete product");
      setDeleteTarget(null);
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <p className="text-sm text-muted-foreground">Failed to load products</p>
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
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl bg-background/80 pl-9"
              autoComplete="off"
            />
          </div>
          <Button onClick={openAdd} className="ml-auto rounded-xl" disabled={isLoading}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Product
          </Button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-wrapper-scroll">
          <table className="data-table">
            <colgroup>
              <col className="w-[24%]" />
              <col className="w-[16%]" />
              <col className="w-[18%]" />
              <col className="w-[12%]" />
              <col className="w-[10%]" />
              <col className="w-[12%]" />
              <col className="w-[8%]" />
            </colgroup>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Supplier</th>
                <th className="data-table-number">Price</th>
                <th className="data-table-number">Stock</th>
                <th>Expiry</th>
                <th className="data-table-action">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td>
                        <Skeleton className="h-4 w-28" />
                      </td>
                      <td>
                        <Skeleton className="h-5 w-16 rounded-md" />
                      </td>
                      <td>
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td>
                        <Skeleton className="h-4 w-14" />
                      </td>
                      <td>
                        <Skeleton className="h-4 w-10" />
                      </td>
                      <td>
                        <Skeleton className="h-3 w-20" />
                      </td>
                      <td>
                        <Skeleton className="h-8 w-20 rounded-lg" />
                      </td>
                    </tr>
                  ))
                : paginatedItems.map((p) => (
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
                      <td className="text-muted-foreground">{p.supplier}</td>
                      <td className="data-table-number font-semibold">
                        {p.price} ETB
                      </td>
                      <td className="data-table-number">
                        <span
                          className={
                            p.stock <= p.minStock
                              ? "status-danger"
                              : "status-normal"
                          }
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="text-xs text-muted-foreground whitespace-nowrap">
                        {p.expiryDate || "—"}
                      </td>
                      <td className="data-table-action">
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => openEdit(p)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.id ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 pt-2">
              <div>
                <Label>Product Name *</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={editing.name ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category *</Label>
                  <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={categoryOpen}
                        className="mt-1.5 w-full justify-between rounded-xl font-normal"
                      >
                        {editing.category || "Select or type category…"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[var(--radix-popover-trigger-width)] p-0 rounded-xl"
                      align="start"
                    >
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Search or add category…"
                          value={categorySearch}
                          onValueChange={setCategorySearch}
                        />
                        <CommandList>
                          <CommandEmpty>No category.</CommandEmpty>
                          <CommandGroup>
                            {categoryOptions
                              .filter(
                                (c) =>
                                  !categorySearch.trim() ||
                                  c
                                    .toLowerCase()
                                    .includes(
                                      categorySearch.trim().toLowerCase(),
                                    ),
                              )
                              .map((c) => (
                                <CommandItem
                                  key={c}
                                  value={c}
                                  onSelect={() => setCategory(c)}
                                  className="cursor-pointer"
                                >
                                  <Check
                                    className={
                                      editing.category === c
                                        ? "mr-2 h-4 w-4 opacity-100"
                                        : "mr-2 h-4 w-4 opacity-0"
                                    }
                                  />
                                  {c}
                                </CommandItem>
                              ))}
                            {categorySearch.trim() &&
                              !categoryOptions.some(
                                (c) =>
                                  c.toLowerCase() ===
                                  categorySearch.trim().toLowerCase(),
                              ) && (
                                <CommandItem
                                  value={categorySearch.trim()}
                                  onSelect={() =>
                                    setCategory(categorySearch.trim())
                                  }
                                  className="cursor-pointer text-primary"
                                >
                                  <Plus className="mr-2 h-4 w-4" />
                                  Add &quot;{categorySearch.trim()}&quot;
                                </CommandItem>
                              )}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>Supplier *</Label>
                  <Select
                    value={editing.supplierId ?? ""}
                    onValueChange={(v) =>
                      setEditing({
                        ...editing,
                        supplierId: v,
                        supplier: suppliers.find((s) => s.id === v)?.name ?? "",
                      })
                    }
                  >
                    <SelectTrigger className="mt-1.5 rounded-xl">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Unit Price</Label>
                  <Input
                    type="number"
                    min={0}
                    className="mt-1.5 rounded-xl"
                    value={editing.price ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        price:
                          e.target.value === "" ? undefined : +e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Initial Stock</Label>
                  <Input
                    type="number"
                    min={0}
                    className="mt-1.5 rounded-xl"
                    value={editing.stock ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        stock:
                          e.target.value === "" ? undefined : +e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Min Stock</Label>
                  <Input
                    type="number"
                    min={0}
                    className="mt-1.5 rounded-xl"
                    value={editing.minStock ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minStock:
                          e.target.value === "" ? undefined : +e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Expiry Date</Label>
                  <Input
                    type="date"
                    className="mt-1.5 rounded-xl"
                    value={editing.expiryDate ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, expiryDate: e.target.value })
                    }
                  />
                </div>
              </div>
              <Button
                onClick={handleSave}
                className="mt-2 rounded-xl"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save Product"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleteTarget?.name}? This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductsPage;
