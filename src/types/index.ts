export interface User {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

export interface Order {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  created_at: Date;
}
