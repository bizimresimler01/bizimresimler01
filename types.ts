
export type Unit = 'kg' | 'gr' | 'lt' | 'adet' | 'paket' | 'kutu' | 'koli' | 'çuval' | 'kova' | 'kavanoz';

export interface Product {
  id: string;
  name: string;
  unit: Unit;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  person: string;
  email: string;
  address: string;
  categories: string[];
  created_at: string;
  rating?: number; // 1-5 stars based on best prices
}

export type RequestStatus = 'beklemede' | 'sipariş verildi' | 'teslim alındı';

export interface PurchaseRequest {
  id: string;
  product_id: string;
  quantity: number;
  brand: string;
  features: string;
  note: string;
  status: RequestStatus;
  supplier_id?: string;
  price?: number;
  created_at: string;
  ordered_at?: string;
  received_at?: string;
  product?: Product;
  supplier?: Supplier;
}

export interface PriceOffer {
  id: string;
  product_id: string;
  supplier_id: string;
  price: number;
  brand: string;
  features: string;
  note: string;
  created_at: string;
  product?: Product;
  supplier?: Supplier;
}

export interface Order {
  id: string;
  request_id: string;
  product_id: string;
  supplier_id: string;
  quantity: number;
  price: number;
  brand: string;
  received_at: string;
  created_at: string;
  product?: Product;
  supplier?: Supplier;
}

export type UserRole = 'SATINALMA' | 'MUTFAK';
