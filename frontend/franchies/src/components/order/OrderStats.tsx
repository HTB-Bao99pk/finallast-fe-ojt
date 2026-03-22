import type { OrderStatsPayload } from "@/services/orderService";

type OrderStatsProps = {
  stats: OrderStatsPayload;
  loading?: boolean;
};

export default function OrderStats({ stats, loading = false }: OrderStatsProps) {
  const display = loading
    ? { totalOrders: "...", preparing: "...", delivered: "..." }
    : {
        totalOrders: String(stats.totalOrders),
        preparing: String(stats.preparing),
        delivered: String(stats.delivered),
      };

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="rounded-lg border border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 p-6 shadow-md transition-shadow hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">Total COD</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-900">{display.totalOrders}</h2>
          </div>
          <div className="text-3xl font-bold text-orange-400">ORD</div>
        </div>
      </div>

      <div className="rounded-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 shadow-md transition-shadow hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-yellow-600">Preparing</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-900">{display.preparing}</h2>
          </div>
          <div className="text-3xl font-bold text-yellow-400">PREP</div>
        </div>
      </div>

      <div className="rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-green-100 p-6 shadow-md transition-shadow hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-green-600">Delivered</p>
            <h2 className="mt-2 text-3xl font-bold text-green-900">{display.delivered}</h2>
          </div>
          <div className="text-3xl font-bold text-green-400">DONE</div>
        </div>
      </div>
    </div>
  );
}
