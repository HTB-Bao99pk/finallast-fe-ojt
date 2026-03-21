import type { OrderStatsPayload } from "../api/orderApi";

type OrderStatsProps = {
  stats: OrderStatsPayload;
  loading?: boolean;
};

const StatsCard = ({
  label,
  value,
  icon,
  colors,
}: {
  label: string;
  value: number;
  icon: string;
  colors: string;
}) => (
  <div className={`p-6 ${colors} rounded-lg shadow-md border transition-shadow`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
        <h2 className="text-3xl font-bold text-gray-900 mt-2">{value.toLocaleString()}</h2>
      </div>
      <div className="text-4xl">{icon}</div>
    </div>
  </div>
);

export default function OrderStats({ stats, loading = false }: OrderStatsProps) {
  const total = loading ? 0 : stats.totalOrders ?? 0;
  const preparing = loading ? 0 : stats.preparing ?? 0;
  const delivered = loading ? 0 : stats.delivered ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatsCard
        label="Total COD Today"
        value={total}
        icon="📦"
        colors="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200"
      />
      <StatsCard
        label="Preparing"
        value={preparing}
        icon="⏳"
        colors="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200"
      />
      <StatsCard
        label="Delivered"
        value={delivered}
        icon="✅"
        colors="bg-gradient-to-br from-green-50 to-green-100 border border-green-200"
      />
    </div>
  );
}
