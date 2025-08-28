export interface User {
  id: number;
  username: string;
  email: string;
  role: 'farmer' | 'consumer' | 'logistics';
  fullName: string;
  phone: string;
  address: string;
  state: string;
  district: string;
  isVerified: boolean;
}

export interface Product {
  id: number;
  farmerId: number;
  quantity: number;
  pricePerKg: number;
  harvestDate: string;
  expiryDate: string;
  quality: 'Grade A' | 'Grade B' | 'Grade C';
  description?: string;
  isAvailable: boolean;
  location: string;
  state: string;
  district: string;
  farmer?: User;
}

export interface Order {
  id: number;
  consumerId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled';
  deliveryAddress: string;
  logisticsId?: number;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  product?: Product;
  consumer?: User;
  logistics?: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

export interface OrderState {
  orders: Order[];
  loading: boolean;
  error: string | null;
} 