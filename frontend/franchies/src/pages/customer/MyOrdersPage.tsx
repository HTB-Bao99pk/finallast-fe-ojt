import { useEffect, useMemo, useState } from 'react';
import { Package, Search, Clock, CheckCircle2, Truck, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { getCustomerOrders } from '@/features/order/api/orderApi';
import type { OrderRecord } from '@/features/order/api/orderApi';

const normalizeStatusKey = (status = '') => {
    return status
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, '-');
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: JSX.Element | null }> = {
    'dang-pha-che': { label: 'Đang pha chế', color: 'text-amber-600', icon: <Clock className="w-4 h-4" /> },
    'preparing': { label: 'Đang pha chế', color: 'text-amber-600', icon: <Clock className="w-4 h-4" /> },
    'dang-giao': { label: 'Đang giao', color: 'text-blue-600', icon: <Truck className="w-4 h-4" /> },
    'shipping': { label: 'Đang giao', color: 'text-blue-600', icon: <Truck className="w-4 h-4" /> },
    'dang-giao': { label: 'Đang giao', color: 'text-blue-600', icon: <Truck className="w-4 h-4" /> },
    'da-giao': { label: 'Đã giao', color: 'text-emerald-600', icon: <CheckCircle2 className="w-4 h-4" /> },
    'delivered': { label: 'Đã giao', color: 'text-emerald-600', icon: <CheckCircle2 className="w-4 h-4" /> },
    'da-huy': { label: 'Đã hủy', color: 'text-rose-600', icon: <RotateCcw className="w-4 h-4" /> },
    'cancelled': { label: 'Đã hủy', color: 'text-rose-600', icon: <RotateCcw className="w-4 h-4" /> },
};

const DEFAULT_STATUS = { label: 'Đang xử lý', color: 'text-gray-600', icon: null };

const formatCurrency = (value?: number | string) => {
    if (typeof value === 'number') {
        return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
    }
    if (typeof value === 'string' && value.trim().length > 0) {
        return value;
    }
    return '₫0';
};

const formatDate = (value?: string | number) => {
    if (!value) return '';
    const date = typeof value === 'number' ? new Date(value) : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(date);
};

const getStatusMeta = (order: OrderRecord) => {
    const key = normalizeStatusKey(order.status);
    return STATUS_CONFIG[key] ?? DEFAULT_STATUS;
};

const findOrderItems = (order: OrderRecord) => {
    if (Array.isArray(order.items)) return order.items.map((item) => ({
        name: typeof item === 'string' ? item : item?.name,
        quantity: typeof item === 'object' && item?.quantity ? item.quantity : 1,
        price: typeof item === 'object' ? item.price : undefined,
    }));
    if (Array.isArray(order.orderItems)) return order.orderItems;
    return [];
};

function OrderRow({ order }: { order: OrderRecord }) {
    const [open, setOpen] = useState(false);
    const statusMeta = getStatusMeta(order);
    const totalAmount =
        order.totalAmount ?? order.total ?? order.orderTotal ?? order.totalPrice ?? order.amount ?? 0;
    const items = findOrderItems(order);
    const orderId = order.orderNumber ?? order.code ?? order.id ?? 'N/A';
    const storeName = order.storeName ?? order.store ?? order.branchName ?? 'Capital Coffee';
    const orderDateIso = order.createdAt ?? order.orderDate ?? order.placedAt ?? '';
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
                            <span className="font-semibold text-gray-900">{orderId}</span>
                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${statusMeta.color}`}>
                                {statusMeta.icon}
                                {statusMeta.label}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5 truncate">{storeName}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(orderDateIso)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                    <span className="font-bold text-gray-900">{formatCurrency(totalAmount)}</span>
                    {open ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                </div>
            </button>

            {open && (
                <div className="border-t border-gray-100 bg-gray-50 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Sản phẩm</p>
                    <ul className="space-y-1 mb-4">
                        {items.length === 0 && (
                            <li className="text-sm text-gray-500">Không có chi tiết sản phẩm.</li>
                        )}
                        {items.map((item, index) => (
                            <li key={`${item.name ?? 'item'}-${index}`} className="text-sm text-gray-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                                <span>{item.name}</span>
                                {item.quantity && (
                                    <span className="text-xs text-gray-500">x{item.quantity}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                    <div className="flex gap-2">
                        <button className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 transition-colors">
                            Đặt lại
                        </button>
                        {statusMeta.label === 'Đang pha chế' && (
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
    const [filter, setFilter] = useState('Tất cả');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        getCustomerOrders({ limit: 20 })
            .then(({ orders: fetched }) => {
                setOrders(fetched);
            })
            .catch(() => {
                setError('Không thể tải dữ liệu đơn hàng. Vui lòng thử lại sau.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const availableFilters = useMemo(() => {
        const distinct = new Set<string>();
        orders.forEach((order) => {
            const status = getStatusMeta(order).label;
            distinct.add(status);
        });
        return ['Tất cả', ...Array.from(distinct)];
    }, [orders]);

    const normalizedSearch = search.trim().toLowerCase();

    const filtered = useMemo(() => {
        return orders.filter((order) => {
            const statusLabel = getStatusMeta(order).label;
            if (filter !== 'Tất cả' && statusLabel !== filter) return false;
            if (!normalizedSearch) return true;
            const text = `${order.id ?? order.orderNumber ?? order.code ?? ''} ${order.store ?? order.storeName ?? ''}`.toLowerCase();
            return text.includes(normalizedSearch);
        });
    }, [orders, filter, normalizedSearch]);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Đơn hàng của tôi</h1>
                <p className="text-gray-600 mt-1">Xem lại lịch sử và trạng thái đơn hàng.</p>
            </div>

            <div className="flex gap-2 flex-wrap mb-6">
                {availableFilters.map((f) => (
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

            <div className="relative mb-4 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    type="text"
                    placeholder="Tìm theo mã đơn, cửa hàng..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
            </div>

            {loading && (
                <div className="text-center py-16 text-gray-400">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Đang tải đơn hàng...</p>
                </div>
            )}
            {!loading && error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
                    {error}
                </div>
            )}

            <div className="space-y-3">
                {filtered.length === 0 && !loading ? (
                    <div className="text-center py-16 text-gray-400">
                        <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>Không có đơn hàng nào.</p>
                    </div>
                ) : (
                    filtered.map((order) => {
                        const orderId = order.orderNumber ?? order.code ?? order.id ?? '';
                        return <OrderRow key={orderId || (order.orderDate ?? Math.random())} order={order} />;
                    })
                )}
            </div>
        </div>
    );
}
