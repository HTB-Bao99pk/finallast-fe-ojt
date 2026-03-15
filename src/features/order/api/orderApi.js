import { getOrders, getOrderById, getOrderStats } from "./mockOrders";

// Fetch orders for current user (admin sees all, customer sees only their own orders)
export const fetchOrders = (user) => {
  return Promise.resolve(getOrders({ user }));
};

export const fetchOrderById = (id) => {
  return Promise.resolve(getOrderById(id));
};

export const fetchOrderStats = (user) => {
  return Promise.resolve(getOrderStats({ user }));
};

// Legacy placeholders (if you ever integrate a real backend)
export const updateOrderStatus = (id, status) => {
  return Promise.resolve({ id, status });
};
