import type { OrderRecord } from "../api/orderApi";

type OrderDetailPanelProps = {
  order?: OrderRecord;
};

const formatCurrency = (value: number | undefined) => {
  if (typeof value !== "number") return "₫0";
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
};

const getStatusColor = (status?: string) => {
  const key = String(status || "").toLowerCase();
  if (key.includes("prepared") || key.includes("ready") || key.includes("preparing")) {
    return "bg-yellow-100 text-yellow-800 border border-yellow-300";
  }
  if (key.includes("pending")) {
    return "bg-blue-100 text-blue-800 border border-blue-300";
  }
  if (key.includes("ship") || key.includes("delivering")) {
    return "bg-purple-100 text-purple-800 border border-purple-300";
  }
  if (key.includes("delivered") || key.includes("success")) {
    return "bg-green-100 text-green-800 border border-green-300";
  }
  return "bg-gray-100 text-gray-800 border border-gray-200";
};

const orderIdFromRecord = (order: OrderRecord) =>
  order?.code || order?.orderNumber || order?.orderId || order?.id || "N/A";

export default function OrderDetailPanel({ order }: OrderDetailPanelProps) {
  if (!order) {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div className="p-6 text-center text-gray-500">Select an order to view details</div>
      </div>
    );
  }

  const customerName = order?.customer?.name || order?.customerName || order?.recipientName || "Unknown customer";
  const status = order?.status || "Unknown";
  const payment = order?.paymentMethod || order?.paymentType || "Cash on Delivery (COD)";
  const codAmount = order?.codAmount ?? order?.totalAmount ?? order?.orderTotal ?? 0;
  const items = order?.items ?? order?.orderItems ?? [];

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
        <h3 className="font-bold text-white text-lg">Selected Order</h3>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Order ID</p>
          <p className="text-lg font-bold text-gray-900">{orderIdFromRecord(order)}</p>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Customer</p>
          <p className="text-base font-medium text-gray-700">{customerName}</p>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Status</p>
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(status)}`}
          >
            {status}
          </span>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Payment Method</p>
          <p className="text-base font-medium text-gray-700">{payment}</p>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">COD Amount</p>
          <p className="text-2xl font-bold text-orange-600">{formatCurrency(codAmount)}</p>
        </div>

        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-3">Items</p>
          {items.length === 0 && (
            <p className="text-sm text-gray-500">No item details available.</p>
          )}
          <div className="space-y-2">
            {items.map((item, index) => (
              <div className="flex justify-between text-sm" key={`${item.name}-${index}`}>
                <span className="text-gray-700">
                  {item.name} x{item.quantity ?? 1}
                </span>
                <span className="font-medium text-gray-900">{formatCurrency(item.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 space-y-3">
        <button className="w-full px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors shadow-sm">
          Mark Prepared
        </button>
        <button className="w-full px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg font-semibold transition-colors">
          Assign Delivery
        </button>
      </div>
    </div>
  );
}
