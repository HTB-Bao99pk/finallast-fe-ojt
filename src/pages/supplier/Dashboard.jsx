import { Link } from 'react-router';
import { Package, ShoppingCart, BarChart3, AlertTriangle, ClipboardList, ArrowRight } from 'lucide-react';

const summaryCards = [
  {
    label: 'Active products',
    value: '24',
    description: 'Currently visible in your catalog',
    icon: Package,
    color: 'bg-amber-500/10 text-amber-600',
  },
  {
    label: 'Pending orders',
    value: '03',
    description: 'Awaiting fulfillment',
    icon: ShoppingCart,
    color: 'bg-sky-500/10 text-sky-600',
  },
  {
    label: 'Inventory alerts',
    value: '01',
    description: 'Low stock items',
    icon: AlertTriangle,
    color: 'bg-rose-500/10 text-rose-600',
  },
  {
    label: 'Revenue this week',
    value: 'VND 72M',
    description: 'Expected payouts',
    icon: BarChart3,
    color: 'bg-emerald-500/10 text-emerald-600',
  },
];

const quickActions = [
  { label: 'View my products', path: '/supplier/products', icon: Package },
  { label: 'Create new listing', path: '/supplier/products', icon: ClipboardList },
  { label: 'Inspect inventory health', path: '/supplier/products', icon: ShoppingCart },
];

const recentUpdates = [
  { title: 'Order #10234 created', detail: 'ACH Cafe - Pending approval', time: '2 hours ago' },
  { title: 'Low stock: Arabica Blend 250g', detail: 'Adjusting inventory levels', time: '4 hours ago' },
  { title: 'Shipment confirmed', detail: 'Order #10198 to Ho Chi Minh', time: 'Yesterday' },
];

export default function SupplierPortalDashboard() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-500">Supplier portal</p>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Overview of your catalog, orders, and alerts.</p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-500">{card.label}</div>
                <span className={`${card.color} inline-flex h-10 w-10 items-center justify-center rounded-2xl`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500">{card.description}</p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Quick actions</h2>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="group flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 transition hover:border-amber-500 hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-white text-amber-500 shadow-sm">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-medium text-gray-900">{action.label}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:text-amber-500" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Recent updates</h2>
            <span className="text-sm font-medium text-gray-500">Overview in 24h</span>
          </div>
          <div className="space-y-4">
            {recentUpdates.map((update) => (
              <article key={update.title} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <h3 className="text-lg font-semibold text-gray-900">{update.title}</h3>
                <p className="text-sm text-gray-500">{update.detail}</p>
                <p className="text-xs text-gray-400">{update.time}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
