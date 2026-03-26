import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Package,
  Search,
  Clock,
  CheckCircle2,
  Truck,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getCustomerOrders } from '../../services/orderService';
import type { OrderRecord } from '../../services/orderService';

const STATUS_META = {
  processing: { label: 'Đang pha chế', icon: Clock, color: 'text-amber-600' },
  in_transit: { label: 'Đang giao', icon: Truck, color: 'text-blue-600' },
  shipped: { label: 'Đang giao', icon: Truck, color: 'text-blue-600' },
  delivered: { label: 'Đã giao', icon: CheckCircle2, color: 'text-emerald-600' },
  cancelled: { label: 'Đã hủy', icon: RotateCcw, color: 'text-rose-600' },
  blocked: { label: 'Bị chặn', icon: AlertTriangle, color: 'text-rose-600' },
  pending: { label: 'Chờ xử lý', icon: Clock, color: 'text-gray-600' },
  unknown: { label: 'Chưa rõ', icon: Clock, color: 'text-gray-500' },
};

const FILTER_OPTIONS = ['Tất cả', 'Đang pha chế', 'Đang giao', 'Đã giao', 'Đã hủy'];

const getStatusKey = (value?: string) => {
  if (!value) return 'unknown';
  const normalized = value.toLowerCase();
  if (normalized.includes('process')) return 'processing';
  if (normalized.includes('in_transit') || normalized.includes('ship') || normalized.includes('delivering')) return 'in_transit';
  if (normalized.includes('delivered')) return 'delivered';
  if (normalized.includes('cancel')) return 'cancelled';
  if (normalized.includes('block')) return 'blocked';
  if (normalized.includes('pending')) return 'pending';
  return 'unknown';
};

const translateStatusLabel = (value?: string) => STATUS_META[getStatusKey(value)].label;

const formatCurrency = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '—';
  if (typeof value === 'number') {
    return `${value.toLocaleString('vi-VN')}đ`;
  }
  return value.toString();
};

type OrderRowProps = {
  order: OrderRecord;
};

function OrderRow({ order }: OrderRowProps) {
  const [open, setOpen] = useState(false);
  const statusKey = getStatusKey(order.status);
  const statusMeta = STATUS_META[statusKey] ?? STATUS_META.unknown;
  const items = order.orderItems ?? order.items ?? [];
  const detailLabel = order.storeName ?? order.franchiseName ?? order.supplierName ?? order.customer?.name ?? '—';
  const createdAt = order.createdAt ?? order.orderDate ?? order.updatedAt ?? '';
  const amount = order.totalAmount ?? order.amount ?? order.total ?? '';
  const StatusIcon = statusMeta.icon;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="p-2.5 rounded-lg bg-amber-50">
            <Package className="w-5 h-5 text-amber-600" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-gray-900">{order.orderNumber ?? order.id ?? '—'}</span>
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${statusMeta.color}`}>
                <StatusIcon className="w-4 h-4" />
                {statusMeta.label}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5 truncate">{detailLabel}</p>
            <p className="text-xs text-gray-400 mt-0.5">{createdAt || '—'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
          <span className="font-bold text-gray-900">{formatCurrency(amount)}</span>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Sản phẩm</p>
          <ul className="space-y-1 mb-4">
            {items.length > 0 ? (
              items.map((item, index) => (
                <li key={`${order.id ?? order.orderNumber}-${item.name ?? item.productId ?? index}`} className="text-sm text-gray-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                  <span>
                    {item.name ?? item.productId ?? 'Sản phẩm mới'} x{item.quantity ?? 1}
                  </span>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-600">Không có thông tin sản phẩm.</li>
            )}
          </ul>
          <div className="flex gap-2">
            <button className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 transition-colors">
              Đặt lại
            </button>
            {statusKey === 'processing' && (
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
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filter, setFilter] = useState(FILTER_OPTIONS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getCustomerOrders({ page: 1, pageSize: 25 });
      setOrders(response.orders ?? []);
    } catch (err: any) {
      setError(err?.message ?? 'Không thể tải đơn hàng từ server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const statusMatch =
        filter === 'Tất cả' || translateStatusLabel(order.status) === filter;
      if (!statusMatch) return false;
      if (!normalizedSearch) return true;
      const haystack = [
        order.orderNumber,
        order.id,
        order.storeName,
        order.franchiseName,
        order.supplierName,
        order.customer?.name,
      ]
        .filter(Boolean)
        .map((value) => value.toString().toLowerCase());
      return haystack.some((value) => value.includes(normalizedSearch));
    });
  }, [orders, filter, searchQuery]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Đơn hàng của tôi</h1>
        <p className="text-gray-600 mt-1">Xem lại lịch sử và trạng thái đơn hàng.</p>
      </div>

      <div className="flex gap-2 flex-wrap mb-6">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            onClick={() => setFilter(option)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === option
                ? 'bg-amber-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-400'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm theo mã đơn, cửa hàng..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {error && (
        <div className="text-center py-6 px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 mb-4">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50 p-6 text-center text-amber-800 font-semibold">
          Đang tải đơn hàng từ server...
        </div>
      )}

      <div className="space-y-3">
        {!isLoading && filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Không có đơn hàng nào.</p>
          </div>
        ) : (
          filteredOrders.map((order, index) => (
            <OrderRow key={order.id ?? order.orderNumber ?? `order-${index}`} order={order} />
          ))
        )}
      </div>
    </div>
  );
}
