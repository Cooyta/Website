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
  user_id: string;

  status: string;
  total_amount: number;
  currency?: string;

  order_items: OrderItem[];

  created_at?: string;
  updated_at?: string;

  tracking_number?: string;
  estimated_delivery?: string;

  shipments?: Shipment[];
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
