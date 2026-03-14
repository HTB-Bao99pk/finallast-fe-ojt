export default function OrderStats() {
  return (
    <div className="grid grid-cols-3 gap-4">

      <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow-md border border-orange-200 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-orange-600 text-xs font-semibold uppercase tracking-wide">Total COD Today</p>
            <h2 className="text-3xl font-bold text-orange-900 mt-2">24</h2>
          </div>
          <div className="text-4xl">📦</div>
        </div>
      </div>

      <div className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg shadow-md border border-yellow-200 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-yellow-600 text-xs font-semibold uppercase tracking-wide">Preparing</p>
            <h2 className="text-3xl font-bold text-yellow-900 mt-2">8</h2>
          </div>
          <div className="text-4xl">⏳</div>
        </div>
      </div>

      <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md border border-green-200 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-600 text-xs font-semibold uppercase tracking-wide">Delivered</p>
            <h2 className="text-3xl font-bold text-green-900 mt-2">11</h2>
          </div>
          <div className="text-4xl">✅</div>
        </div>
      </div>

    </div>
  );
}