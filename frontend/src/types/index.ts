export type UserRole = 'admin' | 'cashier' | 'inventory_manager';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  status: 'active' | 'inactive';
  displayName?: string;
  email?: string;
  phone?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  supplier: string;
  supplierId?: string; // from API for edit form
  price: number;
  stock: number;
  minStock: number;
  expiryDate: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string;
  products: { name: string; quantity: number; subtotal: number }[];
  total: number;
  paymentMethod: 'cash' | 'telebirr';
  cashier: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  cashier: 'Cashier',
  inventory_manager: 'Inventory Manager',
};
