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
  const queryString = new URLSearchParams(params).toString();
  const response = await http(`/orders/cod${queryString ? "?" + queryString : ""}`);
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload),
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getCustomerOrders = async (params: Record<string, any> = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await http(`/orders${queryString ? "?" + queryString : ""}`);
  const payload = unwrapResponse(response);
  return {
    orders: extractOrders(payload),
    meta: payload?.meta ?? payload?.pagination ?? null,
  };
};

export const getOrderById = (id: string) => {
  return http(`/orders/${id}`);
};

export const updateOrderStatus = (id: string, status: string) => {
  return http(`/orders/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
};

export const getOrderStats = async () => {
  const response = await http(`/orders/stats`);
  const payload = unwrapResponse(response);
  return normalizeStats(payload);
};
