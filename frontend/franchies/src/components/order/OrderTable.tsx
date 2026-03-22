import type { OrderViewModel } from "@/types/order";

type OrderTableProps = {
  orders: OrderViewModel[];
  loading?: boolean;
  selectedOrderId?: string;
  savingStatusId?: string | null;
  onSelect: (orderId: string) => void;
  onUpdateStatus: (orderId: string, status: string) => void;
};

const getStatusColor = (status: string) => {
  const normalized = status.toUpperCase();
  const colors: Record<string, string> = {
    PREPARING: "bg-yellow-100 text-yellow-800 border border-yellow-300",
    PENDING: "bg-blue-100 text-blue-800 border border-blue-300",
    SHIPPING: "bg-purple-100 text-purple-800 border border-purple-300",
    DELIVERED: "bg-green-100 text-green-800 border border-green-300",
  };
  return colors[normalized] || "bg-gray-100 text-gray-800 border border-gray-300";
};

const getNextStatus = (status: string) => {
  const normalized = status.toUpperCase();
  if (normalized === "PENDING") return "PREPARING";
  if (normalized === "PREPARING") return "SHIPPING";
  if (normalized === "SHIPPING") return "DELIVERED";
  return "DELIVERED";
};

export default function OrderTable({
  orders,
  loading = false,
  selectedOrderId,
  savingStatusId,
  onSelect,
  onUpdateStatus,
}: OrderTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
      <table className="w-full">
        <thead className="border-b border-gray-200 bg-gradient-to-r from-orange-50 to-orange-100">
          <tr>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Order ID</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Customer</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Payment</th>
            <th className="p-4 text-left text-sm font-semibold text-gray-700">Status</th>
            <th className="p-4 text-center text-sm font-semibold text-gray-700">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {loading ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-sm text-gray-500">
                Loading orders...
              </td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-sm text-gray-500">
                No COD orders found.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr
                key={order.id}
                className={`cursor-pointer transition-colors duration-150 hover:bg-gray-50 ${
                  selectedOrderId === order.id ? "bg-orange-50" : ""
                }`}
                onClick={() => onSelect(order.id)}
              >
                <td className="p-4 text-sm font-medium text-gray-900">{order.id}</td>
                <td className="p-4 text-sm text-gray-600">{order.customer}</td>
                <td className="p-4 text-sm">
                  <span className="inline-block rounded-full border border-indigo-300 bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-800">
                    {order.payment}
                  </span>
                </td>
                <td className="p-4">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="space-x-2 p-4 text-center">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(order.id);
                    }}
                    className="rounded px-3 py-1 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-50 hover:text-orange-700"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onUpdateStatus(order.id, getNextStatus(order.status));
                    }}
                    disabled={savingStatusId === order.id}
                    className="rounded bg-orange-500 px-3 py-1 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingStatusId === order.id ? "Saving..." : "Next"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
