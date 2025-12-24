export interface OrderItem {
  id: string;
  product_id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  unit_price?: number;
}

export interface Order {
  id: string;
  buyer_id?: string;
  seller_id?: string;
  user_id: string; // Alias for buyer_id for backwards compatibility

  status: string;
  total_amount: number;
  currency?: string;
  shipping_amount?: number;
  tax_amount?: number;
  discount_amount?: number;

  shipping_address?: Record<string, unknown>;
  billing_address?: Record<string, unknown>;
  payment_method?: string;
  payment_intent_id?: string;
  
  type?: 'product' | 'service' | 'auction';
  notes?: string;
  carrier?: string;
  shipped_at?: string;
  delivered_at?: string;

  order_items: OrderItem[];

  created_at?: string;
  updated_at?: string;

  tracking_number?: string;
  estimated_delivery?: string;

  shipments?: Shipment[];
  payments?: Payment[];
}

export interface OrderFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  minAmount?: number;
  maxAmount?: number;
  sellerId?: string;
  buyerId?: string;
}

export interface Payment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string;
  created_at: string;
}

export interface Shipment {
  id: string;
  order_id: string;
  tracking_number: string;
  carrier: string;
  status: string;
  estimated_delivery: string;
  shipped_at?: string;
  delivered_at?: string;
}
