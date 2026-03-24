export type OrderStatus = "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "BLOCKED" | "CONFIRMED" | "PENDING" | "FAILED" | "READY" | "COMPLETED";

export interface OrderItem {
  itemId: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  status: string;
  notes?: string;
}

export interface OrderSummary {
  orderId: string;
  franchiseId: string;
  franchiseName: string;
  supplierId?: string;
  supplierName?: string;
  status: OrderStatus | string;
  amount: number;
  currency?: string;
  createdAt: string;
  updatedAt?: string;
  estimatedDelivery?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  items?: OrderItem[];
  metadata?: {
    summary?: string;
    [key: string]: unknown;
  };
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[];
  notes?: string;
  metadata?: Record<string, unknown>;
}

export interface PaginatedOrderResponse<T = OrderSummary> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface OrderListParams {
  page?: number;
  size?: number;
  status?: string;
  franchiseId?: string;
  supplierId?: string;
  fromDate?: string;
  toDate?: string;
  sort?: string;
}

export interface OrderHistoryParams extends OrderListParams {
  orderId?: string;
}

export interface CreateOrderRequest {
  franchiseId: string;
  supplierId: string;
  items: Array<{
    productId: string;
    quantity: number;
    price?: number;
    notes?: string;
  }>;
  requestedDeliveryDate?: string;
  notes?: string;
}

export interface UpdateOrderRequest {
  franchiseId?: string;
  supplierId?: string;
  items?: Array<{
    productId: string;
    quantity?: number;
    price?: number;
    notes?: string;
  }>;
  requestedDeliveryDate?: string;
  notes?: string;
  status?: string;
  assignedStaffId?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateOrderStatusRequest {
  status: string;
  reason?: string;
  updatedBy?: string;
}

export interface ReassignOrderRequest {
  staffId: string;
  reason?: string;
}

export interface CancelOrderRequest {
  reason?: string;
  code?: string;
}

export interface CancelOrderItemRequest {
  reason?: string;
}

export interface FlagOrderRequest {
  reason: string;
  severity?: "LOW" | "MEDIUM" | "HIGH";
  tags?: string[];
}

export interface PaymentCallbackRequest {
  gateway: string;
  status: string;
  transactionId?: string;
  amount?: number;
  metadata?: Record<string, unknown>;
}

export interface OrderStatusResponse {
  orderId: string;
  status: string;
  updatedAt?: string;
  previousStatus?: string;
}

export interface OrderEstimateTimeResponse {
  orderId: string;
  estimatedTime: string;
  note?: string;
}
