export interface User {
  id: number;
  name: string;
  email: string;
  password_hash?: string;
  created_at: Date;
  updated_at?: Date;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  description?: string;
  category?: string;
  created_at: Date;
  updated_at?: Date;
}

export interface Order {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'refunded' | 'cancelled';
  transaction_id?: string;
  created_at: Date;
  paid_at?: Date;
  refunded_at?: Date;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface AuthToken {
  userId: number;
  iat: number;
  exp: number;
}
