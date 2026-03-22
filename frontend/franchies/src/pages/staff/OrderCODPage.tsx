import { useCallback, useEffect, useMemo, useState } from "react";

import OrderStats from "../../components/order/OrderStats";
import OrderTable from "../../components/order/OrderTable";
import OrderDetailPanel from "../../components/order/OrderDetailPanel";
import {
  getOrderById,
  getOrderStats,
  getOrdersCOD,
  updateOrderStatus,
  type OrderRecord,
  type OrderStatsPayload,
} from "@/services/orderService";
import type { OrderItemViewModel, OrderViewModel } from "@/types/order";

const normalizeStatus = (status?: string) => {
  if (!status) return "PENDING";
  return status.toUpperCase();
};

const normalizeItems = (order: OrderRecord): OrderItemViewModel[] => {
  const source = Array.isArray(order.orderItems)
    ? order.orderItems
    : Array.isArray(order.items)
      ? order.items
      : [];

  return source.map((item) => ({
    name: item.name || "Item",
    quantity: Number(item.quantity ?? 0),
    price: Number(item.price ?? 0),
  }));
};

const normalizeOrder = (order: OrderRecord): OrderViewModel => {
  const id = String(order.id || order.orderNumber || order.code || "");
  const items = normalizeItems(order);

  const codFromItems = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const codAmount = Number(order.codAmount ?? order.totalAmount ?? codFromItems ?? 0);

  return {
    id,
    status: normalizeStatus(order.status),
    customer: order.customer?.name || order.recipientName || "Unknown customer",
    payment: order.paymentMethod || order.paymentType || "COD",
    codAmount,
    items,
  };
};

const computeStatsFromOrders = (orders: OrderViewModel[]): OrderStatsPayload => {
  const preparing = orders.filter((order) => {
    const status = order.status;
    return status === "PREPARING" || status === "PENDING";
  }).length;

  const delivered = orders.filter((order) => order.status === "DELIVERED").length;

  return {
    totalOrders: orders.length,
    preparing,
    delivered,
  };
};

export default function OrderCODPage() {
  const [orders, setOrders] = useState<OrderViewModel[]>([]);
  const [stats, setStats] = useState<OrderStatsPayload>({
    totalOrders: 0,
    preparing: 0,
    delivered: 0,
  });
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [error, setError] = useState<string>("");

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    setError("");
    try {
      const response = await getOrdersCOD({});
      const normalizedOrders = response.orders
        .map((order) => normalizeOrder(order))
        .filter((order) => order.id);

      setOrders(normalizedOrders);
      if (!selectedOrderId && normalizedOrders.length > 0) {
        setSelectedOrderId(normalizedOrders[0].id);
      }
      setStats((current) =>
        current.totalOrders > 0 ? current : computeStatsFromOrders(normalizedOrders)
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load COD orders."
      );
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [selectedOrderId]);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const nextStats = await getOrderStats();
      setStats(nextStats);
    } catch {
      setStats(computeStatsFromOrders(orders));
    } finally {
      setLoadingStats(false);
    }
  }, [orders]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const handleSelectOrder = useCallback(async (orderId: string) => {
    setSelectedOrderId(orderId);
    setLoadingDetail(true);
    try {
      const detail = (await getOrderById(orderId)) as OrderRecord;
      const normalized = normalizeOrder(detail);
      if (!normalized.id) return;

      setOrders((current) => {
        const index = current.findIndex((item) => item.id === normalized.id);
        if (index === -1) return [normalized, ...current];

        const next = [...current];
        next[index] = normalized;
        return next;
      });
    } catch {
      // Keep list row data when detail endpoint is unavailable.
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const handleUpdateStatus = useCallback(
    async (orderId: string, status: string) => {
      setSavingStatusId(orderId);
      setError("");
      try {
        await updateOrderStatus(orderId, status);
        await loadOrders();
        await loadStats();
        await handleSelectOrder(orderId);
      } catch (updateError) {
        setError(
          updateError instanceof Error
            ? updateError.message
            : "Failed to update order status."
        );
      } finally {
        setSavingStatusId(null);
      }
    },
    [handleSelectOrder, loadOrders, loadStats]
  );

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Staff COD Orders</h1>
        <p className="mt-1 text-gray-600">Monitor COD orders and update their status.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <OrderStats stats={stats} loading={loadingStats} />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <OrderTable
            orders={orders}
            loading={loadingOrders}
            selectedOrderId={selectedOrderId}
            savingStatusId={savingStatusId}
            onSelect={handleSelectOrder}
            onUpdateStatus={handleUpdateStatus}
          />
        </div>

        <OrderDetailPanel
          order={selectedOrder}
          loading={loadingDetail}
          savingStatusId={savingStatusId}
          onUpdateStatus={handleUpdateStatus}
        />
      </div>
    </div>
  );
}
