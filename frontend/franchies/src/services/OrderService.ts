import { http } from "@/utils/axiosClient";

const unwrapResponse = (response: any) => {
  if (!response) return null;
  return response?.data ?? response?.result ?? response;
};

const extractOrders = (payload: any) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.orders)) return payload.orders;
  if (Array.isArray(payload.data?.orders)) return payload.data.orders;
  if (Array.isArray(payload.result?.orders)) return payload.result.orders;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.records)) return payload.records;
  return [];
};

const normalizeStats = (payload: any) => {
  const statsSource = payload?.stats ?? payload;
  return {
    totalOrders: Number(
      statsSource?.totalOrders ??
        statsSource?.total ??
        statsSource?.count ??
        statsSource?.orderCount ??
        0
    ),
    preparing: Number(
      statsSource?.preparing ??
        statsSource?.ongoing ??
        statsSource?.inProgress ??
        0
    ),
    delivered: Number(
      statsSource?.delivered ??
        statsSource?.completed ??
        statsSource?.success ??
        0
    ),
  };
};

const buildQueryString = (params: Record<string, any>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    query.append(key, String(value));
  });
  return query.toString();
};

export type OrderRecord = {
  id?: string;
  orderNumber?: string;
  code?: string;
  status?: string;
  customer?: {
    name?: string;
    phone?: string;
  };
  recipientName?: string;
  paymentMethod?: string;
  paymentType?: string;
  totalAmount?: number;
  codAmount?: number;
  orderItems?: Array<{ name?: string; quantity?: number; price?: number }>;
  items?: Array<{ name?: string; quantity?: number; price?: number }>;
};

export type OrderStatsPayload = {
  totalOrders: number;
  preparing: number;
  delivered: number;
};

const ORDERS_PATH = '/products/orders';
const buildUrlWithQuery = (path: string, params?: Record<string, any>) => {
  if (!params) return path;
  const queryString = buildQueryString(params);
  return queryString ? `${path}?${queryString}` : path;
};

export const getOrdersCOD = async (params: Record<string, any> = {}) => {
  const response = await http(buildUrlWithQuery(`${ORDERS_PATH}/cod`, params));
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload) as OrderRecord[],
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getCustomerOrders = async (params: Record<string, any> = {}) => {
  const response = await http(buildUrlWithQuery(`${ORDERS_PATH}/list`, params));
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload) as OrderRecord[],
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getOrderHistory = async (params: Record<string, any> = {}) => {
  const response = await http(buildUrlWithQuery(`${ORDERS_PATH}/history`, params));
  return unwrapResponse(response);
};

export const getOrderList = async (params: Record<string, any> = {}) => {
  const response = await http(buildUrlWithQuery(`${ORDERS_PATH}/list`, params));
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload) as OrderRecord[],
    meta: payload?.meta ?? payload?.pagination ?? payload?.data ?? null,
  };
};

export const getOrderById = (id: string) => http(`${ORDERS_PATH}/${id}`);

export const getOrderStatus = (id: string) => http(`${ORDERS_PATH}/${id}/status`);

export const estimateOrderTime = (id: string) => http(`${ORDERS_PATH}/${id}/estimate-time`);

export const createOrder = (payload: Record<string, any>) =>
  http(`${ORDERS_PATH}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateOrder = (id: string, payload: Record<string, any>) =>
  http(`${ORDERS_PATH}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const updateOrderStatus = (id: string, status: string) =>
  http(`${ORDERS_PATH}/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });

export const reassignOrder = (orderId: string, payload: Record<string, any>) =>
  http(`${ORDERS_PATH}/${orderId}/reassign`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const cancelOrderItem = (orderId: string, itemId: string, reason?: string) =>
  http(`${ORDERS_PATH}/${orderId}/items/${itemId}/cancel`, {
    method: "PUT",
    body: JSON.stringify({ reason }),
  });

export const cancelOrder = (id: string, payload?: Record<string, any>) =>
  http(`${ORDERS_PATH}/${id}/cancel`, {
    method: "PUT",
    body: JSON.stringify(payload ?? {}),
  });

export const staffCancelOrder = (id: string, payload?: Record<string, any>) =>
  http(`${ORDERS_PATH}/${id}/staff-cancel`, {
    method: "PUT",
    body: JSON.stringify(payload ?? {}),
  });

export const flagOrder = (orderId: string, payload: Record<string, any>) =>
  http(`${ORDERS_PATH}/${orderId}/flag`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const paymentCallback = (id: string, payload: Record<string, any>) =>
  http(`${ORDERS_PATH}/${id}/payment-callback`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getOrderStats = async (): Promise<OrderStatsPayload> => {
  const response = await http(`/orders/stats`);
  const payload = unwrapResponse(response);
  return normalizeStats(payload);
};

export const connectLiveOrders = (options?: { token?: string; onOpen?: () => void; onError?: (err: Event) => void }) => {
  const url = new URL(`/api/orders/live`, window.location.origin);
  if (options?.token) {
    url.searchParams.set("access_token", options.token);
  }
  const eventSource = new EventSource(url.toString());
  eventSource.onopen = () => options?.onOpen?.();
  eventSource.onerror = (err) => options?.onError?.(err);
  return eventSource;
};

// Aliases for cross-source compatibility.
export const getCODOrders = getOrdersCOD;
export const getById = getOrderById;
export const create = createOrder;
export const updateStatus = updateOrderStatus;
export const getStats = getOrderStats;
