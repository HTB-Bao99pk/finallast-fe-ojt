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

export const getOrdersCOD = async (params: Record<string, any> = {}) => {
  const queryString = buildQueryString(params);
  const response = await http(`/orders/cod${queryString ? "?" + queryString : ""}`);
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload) as OrderRecord[],
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getCustomerOrders = async (params: Record<string, any> = {}) => {
  const queryString = buildQueryString(params);
  const response = await http(`/orders${queryString ? "?" + queryString : ""}`);
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload) as OrderRecord[],
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getOrderById = (id: string) => {
  return http(`/orders/${id}`);
};

export const createOrder = (payload: Record<string, any>) => {
  return http(`/orders`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const updateOrderStatus = (id: string, status: string) => {
  return http(`/orders/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
};

export const getOrderStats = async (): Promise<OrderStatsPayload> => {
  const response = await http(`/orders/stats`);
  const payload = unwrapResponse(response);
  return normalizeStats(payload);
};

// Aliases for cross-source compatibility.
export const getCODOrders = getOrdersCOD;
export const getById = getOrderById;
export const create = createOrder;
export const updateStatus = updateOrderStatus;
export const getStats = getOrderStats;
