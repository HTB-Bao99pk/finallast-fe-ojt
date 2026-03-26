import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Eye,
  Filter,
  Package,
  Plus,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { createOrder, getOrderList } from '../../services/orderService';
import type { OrderRecord } from '../../services/orderService';
import franchiseService from '@/services/franchiseService';
import { getApprovedSuppliers } from '@/services/supplierService';
import { searchCustomers } from '@/services/customerService';

const statusPalette = {
  Processing: {
    icon: Clock,
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    badgeColor: 'text-yellow-600',
  },
  Delivered: {
    icon: CheckCircle,
    color: 'bg-green-100 text-green-700 border-green-200',
    badgeColor: 'text-green-600',
  },
  Blocked: {
    icon: AlertTriangle,
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    badgeColor: 'text-rose-600',
  },
  Unknown: {
    icon: Clock,
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    badgeColor: 'text-slate-600',
  },
};

type StatusKey = keyof typeof statusPalette;

const dashboardStatus: { key: StatusKey; label: string }[] = [
  { key: 'Processing', label: 'Processing' },
  { key: 'Delivered', label: 'Delivered' },
  { key: 'Blocked', label: 'Blocked' },
];

const fallbackFranchises = [
  { id: 'FR-012', name: 'Downtown Coffee #12' },
  { id: 'FR-008', name: 'Riverside Brew #08' },
  { id: 'FR-015', name: 'City Center #15' },
];

const fallbackSuppliers = [
  { id: 'SUP-001', name: 'Premium Beans Co.' },
  { id: 'SUP-002', name: 'Equipment Express' },
  { id: 'SUP-003', name: 'Global Coffee Supply' },
];

const findStatusKey = (value?: string): StatusKey => {
  if (!value) return 'Unknown';
  const lower = value.toLowerCase();
  const match = (Object.keys(statusPalette) as StatusKey[]).find(
    (key) => key.toLowerCase() === lower
  );
  return match ?? 'Unknown';
};

export function OrderManagement() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [selectedFranchiseId, setSelectedFranchiseId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState('');
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [operationMessage, setOperationMessage] = useState<string | null>(null);
  const [fetchedFranchises, setFetchedFranchises] = useState<{ id: string; name: string }[]>([]);
  const [loadingFranchises, setLoadingFranchises] = useState(false);
  const [franchiseError, setFranchiseError] = useState<string | null>(null);
  const [fetchedSuppliers, setFetchedSuppliers] = useState<{ id: string; name: string }[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [supplierError, setSupplierError] = useState<string | null>(null);
  const [customerOptions, setCustomerOptions] = useState<{ id: string; name: string }[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [customerError, setCustomerError] = useState<string | null>(null);
  const [customerQuery, setCustomerQuery] = useState('');

  const loadOrders = async () => {
    setLoadingOrders(true);
    setOrderError(null);
    try {
      const response = await getOrderList({ page: 1, pageSize: 25 });
      setOrders(response.orders ?? []);
    } catch (error: any) {
      setOrderError(error?.message ?? 'Không thể tải danh sách đơn hàng.');
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadCustomers = async (query = '') => {
    setLoadingCustomers(true);
    setCustomerError(null);
    try {
      const trimmed = query.trim();
      const payload: Record<string, any> = {
        page: 1,
        size: 20,
        sortBy: 'createdAt',
        sortDir: 'DESC',
      };
      if (trimmed) {
        if (trimmed.includes('@')) {
          payload.email = trimmed;
        } else {
          payload.name = trimmed;
        }
      }
      const response = await searchCustomers(payload);
      const responsePayload = response?.data ?? response;
      const list = Array.isArray(responsePayload?.content)
        ? responsePayload.content
        : Array.isArray(responsePayload?.data)
        ? responsePayload.data
        : Array.isArray(responsePayload?.customers)
        ? responsePayload.customers
        : [];
      const normalized = list
        .map((item) => ({
          id: item.id ?? item.customerId ?? item.userId ?? '',
          name: item.name ?? item.fullName ?? item.email ?? 'Unnamed customer',
        }))
        .filter((option) => option.id);
      setCustomerOptions(normalized);
    } catch (error: any) {
      setCustomerError(error?.message ?? 'Không thể tải danh sách khách hàng.');
    } finally {
      setLoadingCustomers(false);
    }
  };

  const loadFranchises = async () => {
    setLoadingFranchises(true);
    setFranchiseError(null);
    try {
      const response = await franchiseService.getAdminFranchises();
      const payload = response?.data ?? response;
      const rawList =
        (payload && typeof payload === 'object' && Array.isArray(payload.content))
          ? payload.content
          : Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.franchises)
          ? payload.franchises
          : [];
      const normalized = rawList
        .map((item) => ({
          id: item.franchiseId ?? item.id ?? item.franchiseCode ?? item.name ?? '',
          name: item.franchiseName ?? item.name ?? item.franchiseCode ?? item.id ?? 'Unnamed franchise',
        }))
        .filter((option) => option.id);
      setFetchedFranchises(normalized);
    } catch (error: any) {
      setFranchiseError(error?.message ?? 'Không thể tải danh sách franchise.');
    } finally {
      setLoadingFranchises(false);
    }
  };

  useEffect(() => {
    void loadOrders();
    void loadFranchises();
    void loadSuppliers();
    void loadCustomers();
  }, []);

  const loadSuppliers = async () => {
    setLoadingSuppliers(true);
    setSupplierError(null);
    try {
      const response = await getApprovedSuppliers(0, 50);
      const payload = response?.data ?? response;
      const rawList =
        Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.suppliers)
          ? payload.suppliers
          : [];
      const normalized = rawList
        .map((item) => ({
          id: item.id ?? item.supplierId ?? item.code ?? item.name ?? '',
          name: item.name ?? item.supplierName ?? item.label ?? item.email ?? 'Unnamed supplier',
        }))
        .filter((option) => option.id);
      setFetchedSuppliers(normalized);
    } catch (error: any) {
      setSupplierError(error?.message ?? 'Không thể tải danh sách supplier.');
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const lowerSearch = searchQuery.toLowerCase();
    return orders.filter((order) => {
      const statusLower = (order.status ?? '').toLowerCase();
      const matchesStatus = filterStatus === 'all' || statusLower.includes(filterStatus.toLowerCase());
      if (!matchesStatus) return false;
      if (!lowerSearch) return true;
      return (
        (order.orderNumber?.toLowerCase().includes(lowerSearch) ?? false) ||
        (order.franchiseName?.toLowerCase().includes(lowerSearch) ?? false) ||
        (order.supplierName?.toLowerCase().includes(lowerSearch) ?? false)
      );
    });
  }, [orders, filterStatus, searchQuery]);

  const statusCounts = useMemo(() => {
    return orders.reduce<Record<StatusKey, number>>((acc, order) => {
      const key = findStatusKey(order.status);
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {} as Record<StatusKey, number>);
  }, [orders]);

  const franchiseDropdownOptions = useMemo(() => {
    if (fetchedFranchises.length) return fetchedFranchises;
    const map = new Map<string, string>();
    orders.forEach((order) => {
      if (order.franchiseId && order.franchiseName) {
        map.set(order.franchiseId, order.franchiseName);
      }
    });
    const options = Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    return options.length ? options : fallbackFranchises;
  }, [orders, fetchedFranchises]);

  const supplierOptions = useMemo(() => {
    if (fetchedSuppliers.length) return fetchedSuppliers;
    const map = new Map<string, string>();
    orders.forEach((order) => {
      if (order.supplierId && order.supplierName) {
        map.set(order.supplierId, order.supplierName);
      }
    });
    const options = Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    return options.length ? options : fallbackSuppliers;
  }, [orders, fetchedSuppliers]);

  const handleCreateOrder = async () => {
    if (!selectedFranchiseId || !selectedSupplierId) {
      setOperationMessage('Chọn franchise và supplier trước khi tạo đơn.');
      return;
    }

    const items = orderItems
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((productId) => ({ productId, quantity: 1 }));

    if (items.length === 0) {
      setOperationMessage('Nhập ít nhất một mã sản phẩm (mỗi dòng).');
      return;
    }

    setIsCreatingOrder(true);
    setOperationMessage(null);
    try {
      await createOrder({
        franchiseId: selectedFranchiseId,
        supplierId: selectedSupplierId,
        items,
        ...(selectedCustomerId ? { customerId: selectedCustomerId } : {}),
      });
      setOrderItems('');
      setShowNewOrderModal(false);
      setOperationMessage('Đơn hàng đã gửi thành công.');
      await loadOrders();
    } catch (error: any) {
      setOperationMessage(error?.message ?? 'Không thể tạo đơn hàng.');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const deliveryDate = (order: OrderRecord) =>
    order.estimateDeliveryDate ?? order.estimatedDelivery ?? order.deliveryDate ?? '—';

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
        {dashboardStatus.map(({ key, label }) => {
          const palette = statusPalette[key];
          const Icon = palette.icon;
          return (
            <div key={key} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg">
                  <Icon className={`w-5 h-5 ${palette.badgeColor}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{label}</p>
                  <p className="text-2xl font-bold text-gray-900">{statusCounts[key] ?? 0}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="flex flex-col md:flex-row gap-4 pb-6 border-b border-gray-200">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order ID, franchise, or supplier..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">All Status</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="blocked">Blocked</option>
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

      {orderError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2 rounded-lg">{orderError}</div>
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
                    Đang tải đơn hàng…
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
                  const statusKey = findStatusKey(order.status);
                  const palette = statusPalette[statusKey];
                  const Icon = palette.icon;
                  const items = order.orderItems ?? order.items ?? [];
                  return (
                    <tr key={order.id ?? order.orderNumber} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-medium text-gray-900">{order.orderNumber ?? order.id ?? '—'}</p>
                        <p className="text-xs text-gray-500">Delivery: {deliveryDate(order)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{order.franchiseName ?? '—'}</p>
                        <p className="text-xs text-gray-500">{order.franchiseId ?? '—'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-gray-900">{order.supplierName ?? '—'}</p>
                          <span title="Supplier status">
                            {order.supplierApproved ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600" />
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">{items.length} items</p>
                        <p className="text-xs text-gray-500">{items[0]?.name ?? items[0]?.productId ?? 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">
                          {order.totalAmount?.toLocaleString
                            ? `$${order.totalAmount.toLocaleString()}`
                            : order.totalAmount ?? '—'}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${palette.color}`}
                        >
                          <Icon className="w-3 h-3" />
                          {order.status ?? 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.createdAt ?? '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          className="text-amber-600 hover:text-amber-700 p-2 hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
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
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Create New Order</h2>
                <p className="text-sm text-gray-500">Fill in the details to place a new franchise order</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewOrderModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
            <div className="p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Franchise</label>
        <select
          value={selectedFranchiseId}
          onChange={(event) => setSelectedFranchiseId(event.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">
            {loadingFranchises && !fetchedFranchises.length ? 'Đang tải franchise...' : 'Select franchise'}
          </option>
          {franchiseDropdownOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        {franchiseError && (
          <p className="text-xs text-rose-600 mt-1">{franchiseError}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Customer (optional)</label>
        <div className="flex gap-2 mb-2">
          <input
            value={customerQuery}
            onChange={(event) => setCustomerQuery(event.target.value)}
            placeholder="Search by name or email"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
          />
          <button
            type="button"
            onClick={() => void loadCustomers(customerQuery)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium"
          >
            Search
          </button>
        </div>
        <select
          value={selectedCustomerId}
          onChange={(event) => setSelectedCustomerId(event.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">
            {loadingCustomers && !customerOptions.length ? 'Đang tải khách hàng...' : 'Select customer (leave blank for guest)'}
          </option>
          {customerOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        {customerError && <p className="text-xs text-rose-600 mt-1">{customerError}</p>}
      </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <select
                  value={selectedSupplierId}
                  onChange={(event) => setSelectedSupplierId(event.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">
                    {loadingSuppliers && !fetchedSuppliers.length ? 'Đang tải supplier...' : 'Select supplier'}
                  </option>
                  {supplierOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
                {supplierError && (
                  <p className="text-xs text-rose-600 mt-1">{supplierError}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Items</label>
                <textarea
                  rows={4}
                  placeholder="Enter product IDs, one per line"
                  value={orderItems}
                  onChange={(event) => setOrderItems(event.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  <strong>Compliance Check:</strong> Only approved suppliers are allowed. Orders from non-approved
                  suppliers may be blocked.
                </p>
              </div>
              {operationMessage && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2 rounded-lg">
                  {operationMessage}
                </div>
              )}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFranchiseId('');
                    setSelectedSupplierId('');
                    setOrderItems('');
                    setOperationMessage(null);
                    setShowNewOrderModal(false);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isCreatingOrder}
                  onClick={handleCreateOrder}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isCreatingOrder ? 'Creating…' : 'Create Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
