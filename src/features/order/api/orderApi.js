import axiosClient from "../../utils/axiosClient";

// Get all COD orders
export const getOrdersCOD = (params = {}) => {
  return axiosClient.get("/orders/cod", { params });
};

// Get order by ID
export const getOrderById = (id) => {
  return axiosClient.get(`/orders/${id}`);
};

// Update order status
export const updateOrderStatus = (id, status) => {
  return axiosClient.put(`/orders/${id}/status`, { status });
};

// Get order statistics
export const getOrderStats = () => {
  return axiosClient.get("/orders/stats");
};
