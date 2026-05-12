import { useState, useMemo, useCallback } from 'react';
import { useProductsQuery } from '@/api/productsApi';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import * as api from '@/lib/api';
import { CartItem, Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Banknote,
  Smartphone,
  X,
  Receipt,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

const SalesPage = () => {
  const queryClient = useQueryClient();
  const { data: products = [], isLoading, isError, refetch } = useProductsQuery();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [completing, setCompleting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'telebirr'>('cash');

  const filtered = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  const addToCart = useCallback((product: Product) => {
    if (product.stock <= 0) {
      toast.error('Out of stock');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error('Not enough stock');
          return prev;
        }
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const updateQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== id));
  }, []);

  const total = useMemo(
    () => cart.reduce((s, c) => s + c.product.price * c.quantity, 0),
    [cart]
  );

  const completeSale = useCallback(async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setCompleting(true);
    try {
      const items = cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
      }));
      const result = await api.salesCheckout(items, paymentMethod);
      if (result?.sale) {
        const methodLabel = paymentMethod === 'telebirr' ? 'Telebirr' : 'Cash';
        toast.success(
          `Sale completed! Total: ${result.sale.total.toLocaleString()} ETB (${methodLabel})`
        );
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
        queryClient.invalidateQueries({ queryKey: ['sales'] });
        setCart([]);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setCompleting(false);
    }
  }, [cart, paymentMethod, queryClient]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        <p className="text-sm text-muted-foreground">Failed to load products</p>
        <Button variant="outline" onClick={() => refetch()} className="rounded-xl">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 animate-fade-in">
      {/* Left: Product Browser */}
      <div className="card-panel flex flex-1 flex-col overflow-hidden">
        <div className="border-b p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">Products</h2>
            <Badge variant="secondary" className="text-[10px] font-semibold">
              {filtered.length} items
            </Badge>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-11 rounded-xl"
              autoComplete="off"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= 0}
                  className="group relative flex flex-col rounded-xl border border-border/80 bg-muted/30 p-4 text-left transition-all hover:border-primary/50 hover:bg-muted/50 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:pointer-events-none"
                >
                  <span
                    className={`absolute top-3 right-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      p.stock <= p.minStock
                        ? 'bg-destructive/15 text-destructive'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {p.stock} in stock
                  </span>
                  <div className="pr-20 min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                      {p.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{p.category}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-base font-bold text-primary tabular-nums">
                      {p.price} ETB
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="card-panel flex w-full max-w-sm flex-col lg:max-w-md">
        <div className="flex items-center gap-3 border-b p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <ShoppingCart className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Cart</h2>
            <p className="text-xs text-muted-foreground">{cart.length} items added</p>
          </div>
        </div>

        <div className="flex-1 divide-y overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Receipt className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm font-medium">No items in cart</p>
              <p className="text-xs mt-1">Search and add products to begin</p>
            </div>
          ) : (
            cart.map((c) => (
              <div key={c.product.id} className="flex items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {c.product.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.product.price} ETB × {c.quantity}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 rounded-lg"
                    onClick={() => updateQty(c.product.id, -1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm font-bold">{c.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 rounded-lg"
                    onClick={() => updateQty(c.product.id, 1)}
                    disabled={c.quantity >= c.product.stock}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    onClick={() => removeItem(c.product.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <p className="w-20 text-right text-sm font-bold text-foreground">
                  {(c.product.price * c.quantity).toLocaleString()} ETB
                </p>
              </div>
            ))
          )}
        </div>

        <div className="border-t p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Payment method</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3 text-center transition-all',
                  paymentMethod === 'cash'
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border/60 bg-muted/30 hover:border-primary/40'
                )}
              >
                <Banknote className="h-5 w-5 text-primary" />
                <span className="text-xs font-semibold text-foreground">Cash</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('telebirr')}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3 text-center transition-all',
                  paymentMethod === 'telebirr'
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border/60 bg-muted/30 hover:border-primary/40'
                )}
              >
                <Smartphone className="h-5 w-5 text-primary" />
                <span className="text-xs font-semibold text-foreground">Telebirr</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-primary/5 p-4 ring-1 ring-primary/10">
            <span className="text-sm font-semibold text-foreground">Total</span>
            <span className="text-2xl font-bold text-primary">
              {total.toLocaleString()} ETB
            </span>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-11 rounded-xl"
              onClick={() => setCart([])}
              disabled={cart.length === 0 || completing}
            >
              <X className="mr-1 h-4 w-4" /> Cancel
            </Button>
            <Button
              className="flex-1 h-11 rounded-xl"
              onClick={completeSale}
              disabled={cart.length === 0 || completing}
            >
              {completing ? 'Processing…' : 'Complete Sale'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesPage;
