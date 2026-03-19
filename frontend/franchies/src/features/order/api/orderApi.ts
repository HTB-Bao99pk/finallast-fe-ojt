import { http } from "../../../utils/axiosClient";

// Get all COD orders
export const getOrdersCOD = (params: Record<string, any> = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return http(`/orders/cod${queryString ? '?' + queryString : ''}`);
};

// Get order by ID
export const getOrderById = (id: string) => {
  return http(`/orders/${id}`);
};

// Update order status
export const updateOrderStatus = (id: string, status: string) => {
  return http(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
};

// Get order statistics
export const getOrderStats = () => {
  return http(`/orders/stats`);
};
