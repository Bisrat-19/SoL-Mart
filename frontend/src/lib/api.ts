/**
 * API origin without trailing slash. Use empty string for same-origin `/api/*`
 * (Docker: nginx proxies to the backend).
 */
export function getApiBase(): string {
  const raw = import.meta.env.VITE_API_URL as string | undefined;
  if (raw === '') return '';
  if (raw != null && String(raw).trim() !== '') {
    return String(raw).trim().replace(/\/$/, '');
  }
  return 'https://sol-mart.onrender.com';
}

const API_BASE = getApiBase();

export function getToken(): string | null {
  return sessionStorage.getItem('smis_token');
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function authLogin(username: string, password: string): Promise<{ token: string; user: import('@/types').User } | null> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (res.status === 429) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Too many login attempts. Please try again later.');
  }
  if (!res.ok) return null;
  const data = await res.json();
  return { token: data.token, user: data.user };
}

export async function authMe(): Promise<import('@/types').User | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export async function authUpdateProfile(updates: { displayName?: string; email?: string; phone?: string }): Promise<import('@/types').User | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${API_BASE}/api/auth/profile`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export async function authChangePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean; error?: string }> {
  const token = getToken();
  if (!token) return { ok: false, error: 'Not authenticated' };
  const res = await fetch(`${API_BASE}/api/auth/change-password`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (res.status === 204) return { ok: true };
  const data = await res.json().catch(() => ({}));
  return { ok: false, error: data.error || 'Failed to change password' };
}

// --- Users (admin only) ---

export type User = import('@/types').User;

export async function usersList(): Promise<{ users: User[] } | null> {
  const res = await fetch(`${API_BASE}/api/users`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}

export async function userGet(id: string): Promise<User | null> {
  const res = await fetch(`${API_BASE}/api/users/${id}`, { headers: authHeaders() });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export async function userCreate(payload: { username: string; password: string; role: string; status?: string }): Promise<User | null> {
  const res = await fetch(`${API_BASE}/api/users`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export async function userUpdate(
  id: string,
  payload: { username?: string; role?: string; status?: string; displayName?: string; email?: string; phone?: string; password?: string }
): Promise<User | null> {
  const res = await fetch(`${API_BASE}/api/users/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export async function userDelete(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/users/${id}`, { method: 'DELETE', headers: authHeaders() });
  return res.status === 204;
}

// --- Suppliers (admin, inventory_manager) ---

export type Supplier = import('@/types').Supplier;

export async function suppliersList(): Promise<{ suppliers: Supplier[] } | null> {
  const res = await fetch(`${API_BASE}/api/suppliers`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}

export async function supplierGet(id: string): Promise<Supplier | null> {
  const res = await fetch(`${API_BASE}/api/suppliers/${id}`, { headers: authHeaders() });
  if (!res.ok) return null;
  const data = await res.json();
  return data.supplier;
}

export async function supplierCreate(payload: { name: string; phone: string; email?: string; address?: string }): Promise<Supplier | null> {
  const res = await fetch(`${API_BASE}/api/suppliers`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.supplier;
}

export async function supplierUpdate(
  id: string,
  payload: { name?: string; phone?: string; email?: string; address?: string }
): Promise<Supplier | null> {
  const res = await fetch(`${API_BASE}/api/suppliers/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.supplier;
}

export async function supplierDelete(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/suppliers/${id}`, { method: 'DELETE', headers: authHeaders() });
  return res.status === 204;
}

// --- Products (admin, inventory_manager) ---

export type Product = import('@/types').Product;

export async function productsList(): Promise<{ products: Product[] } | null> {
  const res = await fetch(`${API_BASE}/api/products`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}

export async function productGet(id: string): Promise<Product | null> {
  const res = await fetch(`${API_BASE}/api/products/${id}`, { headers: authHeaders() });
  if (!res.ok) return null;
  const data = await res.json();
  return data.product;
}

export async function productCreate(payload: {
  name: string;
  category: string;
  supplierId: string;
  price?: number;
  stock?: number;
  minStock?: number;
  expiryDate?: string;
}): Promise<Product | null> {
  const res = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.product;
}

export async function productUpdate(
  id: string,
  payload: {
    name?: string;
    category?: string;
    supplierId?: string;
    price?: number;
    stock?: number;
    minStock?: number;
    expiryDate?: string;
  }
): Promise<Product | null> {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.product;
}

export async function productDelete(id: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE', headers: authHeaders() });
  return res.status === 204;
}

// --- Sales (admin, cashier, inventory_manager for list) ---

export type SaleItem = { productId: string; quantity: number };

export type SaleListItem = { id: string; total: number; paymentMethod: string; date: string };

export async function salesList(params?: { limit?: number; from?: string; to?: string }): Promise<{ sales: SaleListItem[] } | null> {
  const sp = new URLSearchParams();
  if (params?.limit != null) sp.set('limit', String(params.limit));
  if (params?.from) sp.set('from', params.from);
  if (params?.to) sp.set('to', params.to);
  const qs = sp.toString();
  const url = `${API_BASE}/api/sales${qs ? `?${qs}` : ''}`;
  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}

export async function salesCheckout(
  items: SaleItem[],
  paymentMethod: 'cash' | 'telebirr' = 'cash'
): Promise<{ sale: { total: number; paymentMethod: string; items: { name: string; quantity: number; unitPrice: number; subtotal: number }[] } } | null> {
  const res = await fetch(`${API_BASE}/api/sales/checkout`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ items, paymentMethod }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Checkout failed');
  }
  return res.json();
}

// --- Reports (admin) ---

export type SalesReportResponse = {
  summary: { totalRevenue: number; transactionCount: number };
  daily: { date: string; revenue: number; count: number }[];
  paymentBreakdown: { method: string; count: number; revenue: number }[];
  sales: {
    id: string;
    total: number;
    paymentMethod: string;
    date: string;
    items: { productId: string; productName: string; quantity: number; unitPrice: number; subtotal: number }[];
  }[];
};

export async function reportsSales(params: { from: string; to: string }): Promise<SalesReportResponse> {
  const sp = new URLSearchParams();
  sp.set('from', params.from);
  sp.set('to', params.to);
  const res = await fetch(`${API_BASE}/api/reports/sales?${sp}`, { headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Failed to fetch reports (${res.status})`);
  }
  return res.json();
}

// --- Notifications (history with time sent) ---

export type NotificationItem = { id: string; type: string; message: string; metadata: Record<string, unknown>; sentAt: string };

export async function notificationsList(params?: { limit?: number }): Promise<{ notifications: NotificationItem[] } | null> {
  const sp = new URLSearchParams();
  if (params?.limit != null) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  const res = await fetch(`${API_BASE}/api/notifications${qs ? `?${qs}` : ''}`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}
