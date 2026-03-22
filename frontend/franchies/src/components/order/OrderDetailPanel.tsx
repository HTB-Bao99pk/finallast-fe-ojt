import type { OrderViewModel } from "@/types/order";

type OrderDetailPanelProps = {
  order: OrderViewModel | null;
  loading?: boolean;
  savingStatusId?: string | null;
  onUpdateStatus: (orderId: string, status: string) => void;
};

const formatMoney = (value: number) => {
  return new Intl.NumberFormat("vi-VN").format(value);
};

export default function OrderDetailPanel({
  order,
  loading = false,
  savingStatusId,
  onUpdateStatus,
}: OrderDetailPanelProps) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
          <h3 className="text-lg font-bold text-white">Selected Order</h3>
        </div>
        <div className="p-6 text-sm text-gray-500">Loading order detail...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
          <h3 className="text-lg font-bold text-white">Selected Order</h3>
        </div>
        <div className="p-6 text-sm text-gray-500">Select an order to view details.</div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
        <h3 className="text-lg font-bold text-white">Selected Order</h3>
      </div>

      <div className="space-y-4 p-6">
        <div className="border-b pb-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Order ID</p>
          <p className="text-lg font-bold text-gray-900">{order.id}</p>
        </div>

        <div className="border-b pb-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Customer</p>
          <p className="text-base font-medium text-gray-700">{order.customer}</p>
        </div>

        <div className="border-b pb-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Status</p>
          <span className="inline-block rounded-full border border-yellow-300 bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
            {order.status}
          </span>
        </div>

        <div className="border-b pb-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Payment Method</p>
          <p className="text-base font-medium text-gray-700">{order.payment}</p>
        </div>

        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">COD Amount</p>
          <p className="text-2xl font-bold text-orange-600">{formatMoney(order.codAmount)} VND</p>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Items</p>
          <div className="space-y-2">
            {order.items.length > 0 ? (
              order.items.map((item, index) => (
                <div key={`${item.name}-${index}`} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-medium text-gray-900">{formatMoney(item.price)} VND</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No item details provided.</p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
        <button
          type="button"
          onClick={() => onUpdateStatus(order.id, "PREPARING")}
          disabled={savingStatusId === order.id}
          className="w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Mark Preparing
        </button>
        <button
          type="button"
          onClick={() => onUpdateStatus(order.id, "SHIPPING")}
          disabled={savingStatusId === order.id}
          className="w-full rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Assign Delivery
        </button>
        <button
          type="button"
          onClick={() => onUpdateStatus(order.id, "DELIVERED")}
          disabled={savingStatusId === order.id}
          className="w-full rounded-lg bg-green-600 px-4 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Mark Delivered
        </button>
      </div>
    </div>
  );
}
