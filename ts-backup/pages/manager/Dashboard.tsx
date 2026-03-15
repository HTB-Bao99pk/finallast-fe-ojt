import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  Coffee,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Link } from 'react-router';

export function ManagerDashboard() {
  const kpis = [
    {
      title: "Today's Revenue",
      value: '$4,320',
      change: '+9.4%',
      trend: 'up',
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Orders Today',
      value: '128',
      change: '+5.1%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'bg-blue-500',
    },
    {
      title: 'Staff On Shift',
      value: '7',
      change: '-1',
      trend: 'down',
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Cups Served',
      value: '312',
      change: '+13.2%',
      trend: 'up',
      icon: Coffee,
      color: 'bg-amber-500',
    },
  ];

  const revenueData = [
    { day: 'Mon', revenue: 3800, orders: 105 },
    { day: 'Tue', revenue: 4100, orders: 118 },
    { day: 'Wed', revenue: 3950, orders: 110 },
    { day: 'Thu', revenue: 4320, orders: 128 },
    { day: 'Fri', revenue: 5200, orders: 155 },
    { day: 'Sat', revenue: 6100, orders: 182 },
    { day: 'Sun', revenue: 5700, orders: 165 },
  ];

  const hourlyData = [
    { hour: '7AM', orders: 18 },
    { hour: '8AM', orders: 32 },
    { hour: '9AM', orders: 45 },
    { hour: '10AM', orders: 28 },
    { hour: '11AM', orders: 22 },
    { hour: '12PM', orders: 38 },
    { hour: '1PM', orders: 35 },
    { hour: '2PM', orders: 20 },
    { hour: '3PM', orders: 15 },
    { hour: '4PM', orders: 12 },
  ];

  const alerts = [
    {
      type: 'critical',
      title: 'Low Milk Stock',
      message: 'Whole milk below minimum threshold (15L remaining)',
      time: '10 min ago',
    },
    {
      type: 'warning',
      title: 'Staff Shortage',
      message: 'Evening shift - 1 staff called in sick',
      time: '45 min ago',
    },
    {
      type: 'info',
      title: 'Equipment Check',
      message: 'Espresso machine #2 maintenance due tomorrow',
      time: '2 hours ago',
    },
  ];

  const recentOrders = [
    { id: 'ORD-1041', item: 'Americano x2, Latte x1', amount: '$18.50', status: 'Completed', time: '5 min ago' },
    { id: 'ORD-1040', item: 'Cappuccino x3', amount: '$21.00', status: 'In Progress', time: '8 min ago' },
    { id: 'ORD-1039', item: 'Espresso x1, Muffin x2', amount: '$14.75', status: 'Completed', time: '12 min ago' },
    { id: 'ORD-1038', item: 'Frappuccino x2, Cookie x1', amount: '$22.30', status: 'Completed', time: '18 min ago' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Store Dashboard</h1>
        <p className="text-gray-600 mt-1">Riverside Brew #08 — Today's Overview · March 9, 2026</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const TrendIcon = kpi.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <div key={kpi.title} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${kpi.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  <TrendIcon className="w-4 h-4" />
                  {kpi.change}
                </div>
              </div>
              <h3 className="text-gray-600 text-sm mb-1">{kpi.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Revenue */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#d97706" strokeWidth={2} name="Revenue ($)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hourly Orders Today</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#d97706" name="Orders" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts & Recent Orders */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Store Alerts</h3>
            <Link to="/manager/operations" className="text-sm text-amber-600 hover:text-amber-700 font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => {
              let bgClass = 'bg-blue-50 border-blue-500';
              if (alert.type === 'critical') bgClass = 'bg-red-50 border-red-500';
              else if (alert.type === 'warning') bgClass = 'bg-yellow-50 border-yellow-500';
              let iconClass = 'text-blue-600';
              if (alert.type === 'critical') iconClass = 'text-red-600';
              else if (alert.type === 'warning') iconClass = 'text-yellow-600';
              return (
              <div
                key={alert.title}
                className={`p-4 rounded-lg border-l-4 ${bgClass}`}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className={`w-5 h-5 flex-shrink-0 ${iconClass}`}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">{alert.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                    <p className="text-xs text-gray-500 mt-2">{alert.time}</p>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
            <Link to="/manager/operations" className="text-sm text-amber-600 hover:text-amber-700 font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{order.id}</p>
                  <p className="text-sm text-gray-600">{order.item}</p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {order.time}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{order.amount}</p>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      order.status === 'Completed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/manager/staff"
          className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl p-6 transition-colors group"
        >
          <Users className="w-8 h-8 mb-3" />
          <h4 className="font-semibold mb-1">Manage Staff</h4>
          <p className="text-sm text-amber-100">View and assign shifts</p>
          <ArrowRight className="w-5 h-5 mt-3 group-hover:translate-x-1 transition-transform" />
        </Link>
        <Link
          to="/manager/inventory"
          className="bg-white border-2 border-gray-200 hover:border-amber-600 rounded-xl p-6 transition-colors group"
        >
          <CheckCircle className="w-8 h-8 mb-3 text-amber-600" />
          <h4 className="font-semibold mb-1 text-gray-900">Check Inventory</h4>
          <p className="text-sm text-gray-600">View current stock levels</p>
          <ArrowRight className="w-5 h-5 mt-3 text-amber-600 group-hover:translate-x-1 transition-transform" />
        </Link>
        <Link
          to="/manager/sales"
          className="bg-white border-2 border-gray-200 hover:border-amber-600 rounded-xl p-6 transition-colors group"
        >
          <TrendingUp className="w-8 h-8 mb-3 text-amber-600" />
          <h4 className="font-semibold mb-1 text-gray-900">Sales Report</h4>
          <p className="text-sm text-gray-600">View detailed analytics</p>
          <ArrowRight className="w-5 h-5 mt-3 text-amber-600 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
