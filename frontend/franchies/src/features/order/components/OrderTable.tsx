import type { OrderRecord } from "../api/orderApi";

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

type OrderTableProps = {
  orders: OrderRecord[];
  selectedOrderId?: string;
  isLoading?: boolean;
  onSelectOrder?: (order: OrderRecord) => void;
};

const formatOrderId = (order: OrderRecord) =>
  order?.code || order?.orderNumber || order?.orderId || order?.id;

const getCustomerName = (order: OrderRecord) =>
  order?.customer?.name ||
  order?.customerName ||
  order?.recipientName ||
  "Unknown";

export default function OrderTable({
  orders,
  selectedOrderId,
  isLoading = false,
  onSelectOrder,
}: OrderTableProps) {
  const rows = isLoading ? [] : orders;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-orange-50 to-orange-100 border-b border-gray-200">
          <tr>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Order ID</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Customer</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Payment</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Status</th>
            <th className="p-4 text-center text-sm font-semibold text-gray-700">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {isLoading && (
            <tr>
              <td colSpan={5} className="p-6 text-center text-sm text-gray-500">
                Loading orders...
              </td>
            </tr>
          )}
          {!isLoading && rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-6 text-center text-sm text-gray-500">
                No COD orders found.
              </td>
            </tr>
          )}
          {!isLoading &&
            rows.map((order, idx) => {
              const fallbackId = `order-${idx}`;
              const orderId = formatOrderId(order) || fallbackId;
              const paymentType = order?.paymentMethod || order?.paymentType || "COD";
              const isActive = selectedOrderId && orderId === selectedOrderId;

              return (
                <tr
                  key={orderId}
                  className={`hover:bg-gray-50 transition-colors duration-150 cursor-pointer ${
                    isActive ? "bg-orange-50" : ""
                  }`}
                  onClick={() => onSelectOrder?.(order)}
                >
                  <td className="p-4 text-sm font-medium text-gray-900">{orderId}</td>
                  <td className="p-4 text-sm text-gray-600">{getCustomerName(order)}</td>
                  <td className="p-4 text-sm">
                    <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium border border-indigo-300">
                      {paymentType}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order?.status)}`}>
                      {order?.status || "Unknown"}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-3 py-1 rounded transition-colors text-sm font-medium">
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}
