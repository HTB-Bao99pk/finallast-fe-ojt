import { useState } from 'react';
import { Package, Search, Clock, CheckCircle2, Truck, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

const orders = [
  {
    id: 'OD-24061',
    store: 'Capital Coffee - Quận 1',
    date: '05/03/2026 • 15:25',
    status: 'Đang pha chế',
    total: '89,000đ',
    items: ['Cà Phê Sữa Đá (L)', 'Bánh Croissant x1'],
  },
  {
    id: 'OD-24012',
    store: 'Capital Coffee - Thủ Đức',
    date: '04/03/2026 • 19:10',
    status: 'Đã giao',
    total: '129,000đ',
    items: ['Caramel Macchiato (M)', 'Trà Đào Cam Sả (L)'],
  },
  {
    id: 'OD-23974',
    store: 'Capital Coffee - Bình Thạnh',
    date: '02/03/2026 • 08:40',
    status: 'Đã hủy',
    total: '59,000đ',
    items: ['Matcha Latte (S)'],
  },
  {
    id: 'OD-23901',
    store: 'Capital Coffee - Quận 7',
    date: '28/02/2026 • 14:05',
    status: 'Đã giao',
    total: '175,000đ',
    items: ['Đá Xay Mocha (L)', 'Sinh Tố Bơ (L)', 'Croissant x2'],
  },
  {
    id: 'OD-23855',
    store: 'Capital Coffee - Quận 3',
    date: '25/02/2026 • 09:30',
    status: 'Đã giao',
    total: '95,000đ',
    items: ['Americano (M)', 'Bánh Mì x1'],
  },
];

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  'Đang pha chế': { color: 'text-amber-600', icon: <Clock className="w-4 h-4" /> },
  'Đã giao':      { color: 'text-emerald-600', icon: <CheckCircle2 className="w-4 h-4" /> },
  'Đã hủy':       { color: 'text-rose-600', icon: <RotateCcw className="w-4 h-4" /> },
  'Đang giao':    { color: 'text-blue-600', icon: <Truck className="w-4 h-4" /> },
};

function OrderRow({ order }: Readonly<{ order: typeof orders[0] }>) {
  const [open, setOpen] = useState(false);
  const cfg = statusConfig[order.status] ?? { color: 'text-gray-600', icon: null };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="p-2.5 rounded-lg bg-amber-50">
            <Package className="w-5 h-5 text-amber-600" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-gray-900">{order.id}</span>
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${cfg.color}`}>
                {cfg.icon}{order.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5 truncate">{order.store}</p>
            <p className="text-xs text-gray-400 mt-0.5">{order.date}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
          <span className="font-bold text-gray-900">{order.total}</span>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Sản phẩm</p>
          <ul className="space-y-1 mb-4">
            {order.items.map((item) => (
              <li key={item} className="text-sm text-gray-700 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 transition-colors">
              Đặt lại
            </button>
            {order.status === 'Đang pha chế' && (
              <button className="rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-medium px-4 py-2 transition-colors">
                Hủy đơn
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyOrdersPage() {
  const [filter, setFilter] = useState('Tất cả');
  const filters = ['Tất cả', 'Đang pha chế', 'Đang giao', 'Đã giao', 'Đã hủy'];

  const filtered = filter === 'Tất cả' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Đơn hàng của tôi</h1>
        <p className="text-gray-600 mt-1">Xem lại lịch sử và trạng thái đơn hàng.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-amber-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm theo mã đơn, cửa hàng..."
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Không có đơn hàng nào.</p>
          </div>
        ) : (
          filtered.map((o) => <OrderRow key={o.id} order={o} />)
        )}
      </div>
    </div>
  );
}
