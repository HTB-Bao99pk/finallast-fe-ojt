import { useEffect, useState } from 'react';
import { Users, CheckCircle, AlertCircle, Clock, TrendingUp, ArrowLeft, UserX, Star } from 'lucide-react';
import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Link } from 'react-router-dom';
import { getAllSuppliersInDashboard, getDashboardSummary } from '../../api/supplierApi';

interface SupplierDashboardStats {
  total: number;
  approved: number;
  pending: number;
  suspended: number;
  deleted: number;
  rejected: number;
}

interface GrowthDataPoint {
  label: string;
  activities: number;
}

interface RecentActivity {
  action: string;
  performedAt: string;
  performedBy: string;
  supplierName: string;
}

interface TopSupplier {
  id: string;
  name: string;
  rating: number;
}

const emptyStats: SupplierDashboardStats = {
  total: 0,
  approved: 0,
  pending: 0,
  suspended: 0,
  deleted: 0,
  rejected: 0,
};

const buildGrowthData = (activities: RecentActivity[]): GrowthDataPoint[] => {
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(a.performedAt).getTime() - new Date(b.performedAt).getTime()
  );
  const activityByDay: Record<string, number> = {};
  sortedActivities.forEach((item) => {
    const date = new Date(item.performedAt);
    if (Number.isNaN(date.getTime())) {
      return;
    }
    const label = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    activityByDay[label] = (activityByDay[label] || 0) + 1;
  });

  return Object.entries(activityByDay)
    .map(([label, activitiesCount]) => ({ label, activities: activitiesCount }))
    .slice(-7);
};

const normalizeSupplierList = (payload: any): any[] => {
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  if (Array.isArray(payload?.result?.content)) return payload.result.content;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
};

const deriveStatsFromSupplierList = (suppliers: any[]): SupplierDashboardStats => {
  return suppliers.reduce<SupplierDashboardStats>(
    (acc, supplier) => {
      const status = String(supplier?.status ?? '').toUpperCase();
      acc.total += 1;
      if (status === 'APPROVED') acc.approved += 1;
      else if (status === 'PENDING') acc.pending += 1;
      else if (status === 'SUSPENDED') acc.suspended += 1;
      else if (status === 'DELETED') acc.deleted += 1;
      else if (status === 'REJECTED') acc.rejected += 1;
      return acc;
    },
    { ...emptyStats }
  );
};

const deriveRecentActivitiesFromSupplierList = (suppliers: any[]): RecentActivity[] => {
  return [...suppliers]
    .sort((a, b) => {
      const aTime = new Date(a?.updateAt ?? a?.createdAt ?? 0).getTime();
      const bTime = new Date(b?.updateAt ?? b?.createdAt ?? 0).getTime();
      return bTime - aTime;
    })
    .slice(0, 10)
    .map((supplier) => ({
      action:
        String(supplier?.status ?? '').toUpperCase() === 'PENDING'
          ? 'PENDING'
          : 'UPDATE',
      performedAt: supplier?.updateAt ?? supplier?.createdAt ?? new Date().toISOString(),
      performedBy: supplier?.updatedBy ?? supplier?.createdBy ?? 'system',
      supplierName: supplier?.name ?? `Supplier #${supplier?.id ?? '-'}`,
    }));
};

const deriveTopSuppliersFromSupplierList = (suppliers: any[]): TopSupplier[] => {
  return [...suppliers]
    .map((supplier) => ({
      id: String(supplier?.id ?? ''),
      name: String(supplier?.name ?? 'Unknown supplier'),
      rating: Number(supplier?.rating ?? supplier?.score ?? 0),
    }))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);
};

export default function SupplierDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SupplierDashboardStats>({ ...emptyStats });
  const [topSuppliers, setTopSuppliers] = useState<TopSupplier[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [growthData, setGrowthData] = useState<GrowthDataPoint[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        try {
          const summary = await getDashboardSummary();
          const hasMetrics = summary?.supplierMetrics && typeof summary.supplierMetrics === 'object';

          if (hasMetrics) {
            const supplierMetrics: SupplierDashboardStats = {
              total: Number(summary?.supplierMetrics?.total ?? 0),
              approved: Number(summary?.supplierMetrics?.approved ?? 0),
              pending: Number(summary?.supplierMetrics?.pending ?? 0),
              suspended: Number(summary?.supplierMetrics?.suspended ?? 0),
              deleted: Number(summary?.supplierMetrics?.deleted ?? 0),
              rejected: Number(summary?.supplierMetrics?.rejected ?? 0),
            };

            const activities: RecentActivity[] = Array.isArray(summary?.recentActivities)
              ? summary.recentActivities
              : [];
            const bestSuppliers: TopSupplier[] = Array.isArray(summary?.topSuppliers)
              ? summary.topSuppliers
              : [];

            setStats(supplierMetrics);
            setRecentActivities(activities.slice(0, 10));
            setTopSuppliers(bestSuppliers.slice(0, 5));
            setGrowthData(buildGrowthData(activities));
            return;
          }
        } catch {
          // Fallback below for environments without dashboard-summary endpoint.
        }

        const dashboardListPayload = await getAllSuppliersInDashboard(0, 100);
        const suppliers = normalizeSupplierList(dashboardListPayload);
        const nextActivities = deriveRecentActivitiesFromSupplierList(suppliers);

        setStats(deriveStatsFromSupplierList(suppliers));
        setRecentActivities(nextActivities);
        setTopSuppliers(deriveTopSuppliersFromSupplierList(suppliers));
        setGrowthData(buildGrowthData(nextActivities));
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        setStats({ ...emptyStats });
        setTopSuppliers([]);
        setRecentActivities([]);
        setGrowthData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const kpis = [
    { title: 'Total Suppliers', value: stats.total, change: 'All time', icon: Users, color: 'bg-blue-500', trendColor: 'text-blue-600' },
    { title: 'Approved', value: stats.approved, change: 'Active partners', icon: CheckCircle, color: 'bg-green-500', trendColor: 'text-green-600' },
    { title: 'Pending Approval', value: stats.pending, change: 'Needs review', icon: Clock, color: 'bg-amber-500', trendColor: 'text-amber-600' },
    { title: 'Suspended', value: stats.suspended, change: 'Inactive', icon: AlertCircle, color: 'bg-red-500', trendColor: 'text-red-600' },
    { title: 'Rejected', value: stats.rejected, change: 'Rejected', icon: UserX, color: 'bg-rose-500', trendColor: 'text-rose-600' },
  ];

  const statusDistribution = [
    { name: 'Approved', value: stats.approved, color: '#10b981' },
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'Suspended', value: stats.suspended, color: '#ef4444' },
    { name: 'Rejected', value: stats.rejected, color: '#f43f5e' },
    { name: 'Deleted', value: stats.deleted, color: '#6b7280' },
  ].filter(item => item.value > 0);

  const formatDateTime = (dateString?: string | null) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActionBadgeClass = (action: string) => {
    if (action === 'APPROVE') return 'bg-green-100 text-green-700';
    if (action === 'CREATE') return 'bg-blue-100 text-blue-700';
    if (action === 'UPDATE') return 'bg-amber-100 text-amber-700';
    if (action === 'PENDING') return 'bg-yellow-100 text-yellow-700';
    if (action === 'DELETE') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) return <div className="p-10 text-gray-500 flex justify-center">Loading dashboard data...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Supplier Overview</h1>
          <p className="mt-1 text-gray-600">Track and manage your supply chain partners</p>
        </div>
        <Link
          to="/admin/suppliers"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Supplier Management
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className={`${kpi.color} rounded-lg p-3 shadow-sm`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-sm font-medium ${kpi.trendColor}`}>
                  <TrendingUp className="h-4 w-4" />
                  {kpi.change}
                </div>
              </div>
              <h3 className="mb-1 text-sm font-medium text-gray-500">{kpi.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Recent Activity Trend</h3>
          <div className="h-75 w-full">
            {growthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ dy: 10 }} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ stroke: '#d1d5db', strokeWidth: 1 }} />
                  <Line type="monotone" dataKey="activities" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Actions" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No activity data available</div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Status Distribution</h3>
          <div className="h-75 w-full">
            {statusDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Top Suppliers</h3>
            <Link to="/admin/suppliers" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</Link>
          </div>
          <div className="space-y-3">
            {topSuppliers.length === 0 ? (
              <p className="text-sm text-gray-500">No top supplier data found.</p>
            ) : (
              topSuppliers.map((sup) => (
                <div key={sup.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 hover:bg-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{sup.name}</p>
                    <p className="text-sm text-gray-500">Supplier ID: {sup.id}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      <Star className="h-3.5 w-3.5" />
                      {sup.rating.toFixed(2)}
                    </span>
                    <p className="text-xs text-gray-400">Top rated supplier</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
          </div>
          <div className="space-y-3">
            {recentActivities.length === 0 ? (
              <p className="text-sm text-gray-500">No recent activities found.</p>
            ) : (
              recentActivities.map((activity, index) => (
                <div key={`${activity.performedAt}-${index}`} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-start gap-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getActionBadgeClass(activity.action)}`}>
                      {activity.action}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-900">{activity.supplierName}</p>
                      <p className="mt-1 text-sm text-gray-600">By {activity.performedBy}</p>
                      <p className="mt-2 text-xs font-medium text-gray-400">{formatDateTime(activity.performedAt)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

