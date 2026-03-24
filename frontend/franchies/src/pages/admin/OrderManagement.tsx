import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle,
  Clock,
  Truck,
  Package,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import type { CreateOrderRequest, OrderSummary } from '../../types/Order';
import orderService from '../../services/OrderService';
import contractService from '../../services/ContractService';

const STATUS_CONFIG: Record<
  string,
  { icon: typeof Clock; color: string; label: string }
> = {
  PROCESSING: { icon: Clock, color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'Processing' },
  SHIPPED: { icon: Truck, color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Shipped' },
  DELIVERED: { icon: CheckCircle, color: 'bg-green-100 text-green-700 border-green-200', label: 'Delivered' },
  BLOCKED: { icon: AlertTriangle, color: 'bg-red-100 text-red-700 border-red-200', label: 'Blocked' },
  CANCELLED: { icon: AlertTriangle, color: 'bg-rose-50 text-rose-600 border-rose-200', label: 'Cancelled' },
};

const getStatusConfig = (status?: string) => {
  if (!status) return STATUS_CONFIG.PROCESSING;
  const key = status.toUpperCase();
  return STATUS_CONFIG[key] ?? { icon: Clock, color: 'bg-slate-100 text-slate-700 border-slate-200', label: status };
};

type FranchiseBrief = {
  franchiseId: string;
  franchiseName: string;
  franchiseCode?: string;
};

type SupplierBrief = {
  supplierId: string;
  supplierName?: string;
};

export function OrderManagement() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [operationMessage, setOperationMessage] = useState<string | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [franchiseOptions, setFranchiseOptions] = useState<FranchiseBrief[]>([]);
  const [franchiseLoading, setFranchiseLoading] = useState(false);
  const [franchiseError, setFranchiseError] = useState<string | null>(null);
  const [supplierOptions, setSupplierOptions] = useState<SupplierBrief[]>([]);
  const [selectedFranchiseId, setSelectedFranchiseId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [orderItems, setOrderItems] = useState('');

  const loadOrders = async () => {
    setLoadingOrders(true);
    setOrderError(null);
    try {
      const response = await orderService.listOrders({ page: 0, size: 25, sort: 'createdAt,desc' });
      setOrders(response.data.data?.content ?? []);
    } catch (err: any) {
      setOrderError(err?.response?.data?.message ?? err?.message ?? 'Không thể tải danh sách đơn hàng');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  useEffect(() => {
    const map = new Map<string, SupplierBrief>();
    orders.forEach((order) => {
      if (order.supplierId) {
        map.set(order.supplierId, {
          supplierId: order.supplierId,
          supplierName: order.supplierName,
        });
      }
    });
    const list = Array.from(map.values());
    setSupplierOptions(list);
    if (!selectedSupplierId && list.length) {
      setSelectedSupplierId(list[0].supplierId);
    }
  }, [orders]);

  useEffect(() => {
    let cancelled = false;

    const fetchFranchises = async () => {
      setFranchiseLoading(true);
      setFranchiseError(null);
      try {
        const response = await contractService.getContractList(0, 200, 'createdAt,desc');
        if (cancelled) return;

        const content = response.data.data?.content ?? [];
        const map = new Map<string, FranchiseBrief>();
        content.forEach((contract) => {
          if (!map.has(contract.franchiseId)) {
            map.set(contract.franchiseId, {
              franchiseId: contract.franchiseId,
              franchiseName: contract.franchiseName,
              franchiseCode: contract.franchiseCode,
            });
          }
        });
        const list = Array.from(map.values());
        setFranchiseOptions(list);
        if (!selectedFranchiseId && list.length) {
          setSelectedFranchiseId(list[0].franchiseId);
        }
      } catch (err: any) {
        if (cancelled) return;
        setFranchiseError(err?.response?.data?.message ?? err?.message ?? 'Không thể tải danh sách franchise');
      } finally {
        if (!cancelled) setFranchiseLoading(false);
      }
    };

    void fetchFranchises();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleEditOrder = (orderId: string) => {
    const text = window.prompt('Nhập trạng thái mới cho đơn hàng', 'PROCESSING');
    if (!text) return;
    const normalized = text.toUpperCase();
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? {
              ...order,
              status: normalized,
            }
          : order
      )
    );
    setOperationMessage(`Đã cập nhật ${orderId} sang ${normalized}`);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (!window.confirm(`Xác nhận xoá đơn ${orderId}?`)) return;
    setOrders((prev) => prev.filter((order) => order.orderId !== orderId));
    setOperationMessage(`Đã xoá đơn ${orderId}`);
  };

  const handleCreateOrder = async () => {
    if (!selectedFranchiseId || !selectedSupplierId) {
      setOperationMessage('Cần chọn franchise và supplier hợp lệ.');
      return;
    }

    const lines = orderItems
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setOperationMessage('Nhập ít nhất một productId (mỗi dòng) để tạo order.');
      return;
    }

    setIsCreating(true);
    setOperationMessage(null);

    const payload: CreateOrderRequest = {
      franchiseId: selectedFranchiseId,
      supplierId: selectedSupplierId,
      items: lines.map((productId) => ({
        productId,
        quantity: 1,
      })),
    };

    try {
      const response = await orderService.createOrder(payload);
      const createdId = response.data.data?.orderId ?? 'mới';
      setOperationMessage(`Đơn ${createdId} đã tạo thành công.`);
      setOrderItems('');
      setShowNewOrderModal(false);
      await loadOrders();
    } catch (err: any) {
      const message = err?.response?.data?.message ?? err?.message ?? 'Không thể tạo đơn hàng.';
      setOperationMessage(message);
    } finally {
      setIsCreating(false);
    }
  };

  const statusCounts = useMemo(() => {
    return orders.reduce<Record<string, number>>((acc, order) => {
      const key = order.status?.toUpperCase() ?? 'UNKNOWN';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        filterStatus === 'all' || order.status?.toLowerCase() === filterStatus;
      const matchesSearch =
        order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (order.franchiseName?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
        (order.supplierName?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      return matchesStatus && matchesSearch;
    });
  }, [orders, filterStatus, searchQuery]);

  const renderItemsSummary = (order: OrderSummary) => {
    if (order.items?.length) {
      return `${order.items.length} items • ${order.items[0].productName ?? order.items[0].productId}`;
    }
    return order.metadata?.summary || 'Items unavailable';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          <p className="text-gray-600 mt-1">Track and manage franchise orders</p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewOrderModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Order
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Processing</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.PROCESSING ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Delivered</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.DELIVERED ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Blocked</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.BLOCKED ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order ID, franchise, or supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Status</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="blocked">Blocked</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              More Filters
            </button>
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {operationMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2 rounded-lg">
          {operationMessage}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Franchise
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loadingOrders ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-gray-500">
                    <Loader2 className="mx-auto animate-spin text-gray-400" />
                    <p>Loading orders…</p>
                  </td>
                </tr>
              ) : orderError ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-rose-600">
                    {orderError}
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-gray-500">
                    Không tìm thấy đơn hàng phù hợp
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const config = getStatusConfig(order.status);
                  const StatusIcon = config.icon;
                  return (
                    <tr key={order.orderId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-medium text-gray-900">{order.orderId}</p>
                        <p className="text-xs text-gray-500">Delivery: {order.estimatedDelivery ?? 'TBD'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{order.franchiseName}</p>
                        <p className="text-xs text-gray-500">{order.franchiseId}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">{order.supplierName ?? 'Supplied data unavailable'}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{renderItemsSummary(order)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">
                          {order.amount?.toLocaleString ? `$${order.amount.toLocaleString()}` : order.amount}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {config.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.createdAt ?? '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditOrder(order.orderId)}
                            className="text-amber-600 hover:text-amber-700 px-3 py-1 border border-amber-200 rounded-full text-xs font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order.orderId)}
                            className="text-rose-600 hover:text-rose-700 px-3 py-1 border border-rose-200 rounded-full text-xs font-semibold transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewOrderModal && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-start justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Create New Order</h2>
              <p className="text-gray-600 mt-1">Fill in the details to place a new franchise order</p>
            </div>
            <div className="p-6 space-y-4">
              {franchiseLoading && (
                <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg flex items-center justify-between">
                  <span>Đang tải franchise …</span>
                  <Loader2 className="animate-spin" />
                </div>
              )}
              {franchiseError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2 rounded-lg">
                  {franchiseError}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Franchise</label>
                  <select
                    value={selectedFranchiseId}
                    onChange={(event) => setSelectedFranchiseId(event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="" disabled>
                      Chọn franchise
                    </option>
                    {franchiseOptions.map((option) => (
                      <option key={option.franchiseId} value={option.franchiseId}>
                        {option.franchiseName} ({option.franchiseId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
                  <select
                    value={selectedSupplierId}
                    onChange={(event) => setSelectedSupplierId(event.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="" disabled>
                      Chọn supplier
                    </option>
                    {supplierOptions.map((option) => (
                      <option key={option.supplierId} value={option.supplierId}>
                        {option.supplierName} ({option.supplierId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Order Items</label>
                <textarea
                  rows={4}
                  placeholder="Mỗi dòng là productId (UUID)"
                  value={orderItems}
                  onChange={(event) => setOrderItems(event.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Compliance Check:</strong> Only approved suppliers are allowed. Orders from non-approved
                  suppliers may be blocked by backend rules.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 space-y-3">
              <p className="text-sm text-amber-800">
                Hệ thống sẽ gọi API thật; hãy đảm bảo franchises/suppliers/productID là hợp lệ trước khi tạo.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowNewOrderModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateOrder}
                  disabled={isCreating || franchiseLoading || !selectedFranchiseId || !selectedSupplierId}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isCreating ? 'Creating…' : 'Create Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
