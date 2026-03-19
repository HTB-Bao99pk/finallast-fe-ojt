const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    'Preparing': 'bg-yellow-100 text-yellow-800 border border-yellow-300',
    'Pending': 'bg-blue-100 text-blue-800 border border-blue-300',
    'Shipping': 'bg-purple-100 text-purple-800 border border-purple-300',
    'Delivered': 'bg-green-100 text-green-800 border border-green-300',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export default function OrderTable() {

  const orders = [
    {
      id: "OD-30001",
      customer: "Nguyen Van A",
      payment: "COD",
      status: "Preparing"
    },
    {
      id: "OD-30002",
      customer: "Tran Thi B",
      payment: "COD",
      status: "Pending"
    },
    {
      id: "OD-30003",
      customer: "Le Minh C",
      payment: "COD",
      status: "Shipping"
    },
    {
      id: "OD-30004",
      customer: "Pham Thu D",
      payment: "COD",
      status: "Delivered"
    }
  ];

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
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer">
              <td className="p-4 text-sm font-medium text-gray-900">{order.id}</td>
              <td className="p-4 text-sm text-gray-600">{order.customer}</td>
              <td className="p-4 text-sm">
                <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium border border-indigo-300">
                  {order.payment}
                </span>
              </td>
              <td className="p-4">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td className="p-4 text-center">
                <button className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-3 py-1 rounded transition-colors text-sm font-medium">
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}