// Mock order data used for admin + customer views.
// In a real app, this would be backed by a database / API.

export const mockOrders = [
  {
    id: 'ORD-2341',
    franchise: 'Downtown Coffee #12',
    franchiseId: 'FR-012',
    supplier: 'Premium Beans Co.',
    supplierApproved: true,
    items: ['Arabica Beans (50kg)', 'Packaging Materials', 'Cups (1000 units)'],
    amount: 4850,
    status: 'Processing',
    date: '2026-02-25',
    estimatedDelivery: '2026-02-28',
    customerId: 'CUS-001',
    customerName: 'Nguyễn Văn A',
    statusLabel: 'Đang pha chế',
  },
  {
    id: 'ORD-2340',
    franchise: 'Riverside Brew #08',
    franchiseId: 'FR-008',
    supplier: 'Equipment Express',
    supplierApproved: true,
    items: ['Espresso Machine Parts', 'Grinder Blades'],
    amount: 3200,
    status: 'Shipped',
    date: '2026-02-25',
    estimatedDelivery: '2026-02-26',
    customerId: 'CUS-001',
    customerName: 'Nguyễn Văn A',
    statusLabel: 'Đang giao',
  },
  {
    id: 'ORD-2339',
    franchise: 'City Center #15',
    franchiseId: 'FR-015',
    supplier: 'Global Coffee Supply',
    supplierApproved: true,
    items: ['Robusta Beans (75kg)', 'Syrups', 'Milk (200L)'],
    amount: 6100,
    status: 'Delivered',
    date: '2026-02-24',
    estimatedDelivery: '2026-02-25',
    customerId: 'CUS-002',
    customerName: 'Trần Thị B',
    statusLabel: 'Đã giao',
  },
  {
    id: 'ORD-2338',
    franchise: 'Harbor View #22',
    franchiseId: 'FR-022',
    supplier: 'Quick Supply Ltd.',
    supplierApproved: false,
    items: ['Coffee Beans (30kg)'],
    amount: 2950,
    status: 'Blocked',
    date: '2026-02-24',
    estimatedDelivery: 'N/A',
    customerId: 'CUS-002',
    customerName: 'Trần Thị B',
    statusLabel: 'Đã hủy',
  },
  {
    id: 'ORD-2337',
    franchise: 'Sunset Cafe #31',
    franchiseId: 'FR-031',
    supplier: 'Premium Beans Co.',
    supplierApproved: true,
    items: ['Arabica Beans (100kg)', 'Tea Supplies'],
    amount: 8500,
    status: 'Processing',
    date: '2026-02-23',
    estimatedDelivery: '2026-02-27',
    customerId: 'CUS-001',
    customerName: 'Nguyễn Văn A',
    statusLabel: 'Đang pha chế',
  },
];

export function getOrders({ user }: { user?: any } = {}) {
  if (!user) return [];

  // Admin can see all orders
  if (user.role === 'ADMIN') {
    return [...mockOrders];
  }

  // Customers only see their own orders
  if (user.role === 'CUSTOMER') {
    return mockOrders.filter((o) => o.customerId === user.id);
  }

  // Staff can see COD orders (all)
  if (user.role === 'STAFF') {
    return [...mockOrders];
  }

  // Default fallback: empty list
  return [];
}

export function getOrderStats({ user }: { user?: any } = {}) {
  const orders = getOrders({ user });
  return {
    total: orders.length,
    processing: orders.filter((o) => o.status === 'Processing').length,
    delivered: orders.filter((o) => o.status === 'Delivered').length,
    blocked: orders.filter((o) => o.status === 'Blocked').length,
  };
}

export function getOrderById(id: string) {
  return mockOrders.find((o) => o.id === id);
}
