export default function OrderDetailPanel() {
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
          <p className="text-lg font-bold text-gray-900">OD-30001</p>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Customer</p>
          <p className="text-base font-medium text-gray-700">Nguyen Van A</p>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Status</p>
          <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium border border-yellow-300">
            Preparing
          </span>
        </div>

        <div className="border-b pb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Payment Method</p>
          <p className="text-base font-medium text-gray-700">Cash on Delivery (COD)</p>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">COD Amount</p>
          <p className="text-2xl font-bold text-orange-600">₫89.000</p>
        </div>

        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-3">Items</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700">Cà Phê Sua Đa (L) x1</span>
              <span className="font-medium text-gray-900">₫45.000</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-700">Bánh Croissant x1</span>
              <span className="font-medium text-gray-900">₫39.000</span>
            </div>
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