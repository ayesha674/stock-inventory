export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  buyPrice: number; // Purchase price
  sellPrice: number; // Sale price
  stockLevel: number; // Computed state
  unit: string; // e.g. "pcs", "kg", "boxes"
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface LedgerTransaction {
  id: string;
  type: 'IN' | 'OUT'; // IN = Purchase, OUT = Sale
  productId: string;
  quantity: number;
  pricePerUnit: number;
  entityId: string; // Supplier ID (if IN) or Customer ID (if OUT)
  timestamp: string; // ISO String
  notes?: string;
}

export interface MonthlyReport {
  month: string; // e.g. "Jan", "Feb"
  revenue: number;
  cost: number;
  profit: number;
}
