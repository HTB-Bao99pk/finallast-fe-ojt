export interface Order {
  orderId: string;
  orderCode?: string;
  customerId?: string;
  customerName?: string;
  franchiseId?: string;
  branchId?: string;
  orderDate: string;
  status: OrderStatus;
  totalAmount: number;
  paymentMethod?: string;
  items?: OrderItem[];
  deliveryAddress?: string;
  notes?: string;
  [key: string]: unknown;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  DELIVERING = 'DELIVERING',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

export interface OrderItem {
  itemId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  [key: string]: unknown;
}

export interface CreateOrderRequest {
  customerId?: string;
  franchiseId?: string;
  branchId?: string;
  items: OrderItem[];
  deliveryAddress?: string;
  paymentMethod?: string;
  notes?: string;
}
