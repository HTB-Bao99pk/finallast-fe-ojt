// Mock order "database" for UI demos

// Internal status keys used across the app. Each page can map to localized labels.
export const ORDER_STATUS = {
  PREPARING: 'preparing',
  SHIPPING: 'shipping',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  BLOCKED: 'blocked',
};

// Seed data representing orders in the system
export const mockOrders = [
  // Customer orders (for /customer/orders)
  {
    id: 'OD-24061',
    customerId: 'customer-1',
    customerName: 'Nguyen Van A',
    store: 'Capital Coffee - Quận 1',
    date: '05/03/2026 • 15:25',
    status: ORDER_STATUS.PREPARING,
    total: '89,000đ',
    items: ['Cà Phê Sữa Đá (L)', 'Bánh Croissant x1'],
  },
  {
    id: 'OD-24012',
    customerId: 'customer-1',
    customerName: 'Nguyen Van A',
    store: 'Capital Coffee - Thủ Đức',
    date: '04/03/2026 • 19:10',
    status: ORDER_STATUS.DELIVERED,
    total: '129,000đ',
    items: ['Caramel Macchiato (M)', 'Trà Đào Cam Sả (L)'],
  },
  {
    id: 'OD-24078',
    customerId: 'customer-1',
    customerName: 'Nguyen Van A',
    store: 'Capital Coffee - Quận 2',
    date: '06/03/2026 • 11:10',
    status: ORDER_STATUS.SHIPPING,
    total: '104,000đ',
    items: ['Sữa Tươi Trân Châu (M)', 'Bánh Nướng Phô Mai'],
  },
  {
    id: 'OD-24035',
    customerId: 'customer-1',
    customerName: 'Nguyen Van A',
    store: 'Capital Coffee - Quận 1',
    date: '03/03/2026 • 08:05',
    status: ORDER_STATUS.CANCELLED,
    total: '68,000đ',
    items: ['Hạt Dẻ Nướng (S)'],
  },
  {
    id: 'OD-23974',
    customerId: 'CUST-002',
    customerName: 'Tran Thi B',
    store: 'Capital Coffee - Bình Thạnh',
    date: '02/03/2026 • 08:40',
    status: ORDER_STATUS.CANCELLED,
    total: '59,000đ',
    items: ['Matcha Latte (S)'],
  },
  {
    id: 'OD-23901',
    customerId: 'CUST-002',
    customerName: 'Tran Thi B',
    store: 'Capital Coffee - Quận 7',
    date: '28/02/2026 • 14:05',
    status: ORDER_STATUS.DELIVERED,
    total: '175,000đ',
    items: ['Đá Xay Mocha (L)', 'Sinh Tố Bơ (L)', 'Croissant x2'],
  },
  {
    id: 'OD-23855',
    customerId: 'CUST-003',
    customerName: 'Le Minh C',
    store: 'Capital Coffee - Quận 3',
    date: '25/02/2026 • 09:30',
    status: ORDER_STATUS.DELIVERED,
    total: '95,000đ',
    items: ['Americano (M)', 'Bánh Mì x1'],
  },

  // Admin / franchise orders (for /admin/orders)
  {
    id: 'ORD-2341',
    franchise: 'Downtown Coffee #12',
    franchiseId: 'FR-012',
    supplier: 'Premium Beans Co.',
    supplierApproved: true,
    items: ['Arabica Beans (50kg)', 'Packaging Materials', 'Cups (1000 units)'],
    amount: 4850,
    status: ORDER_STATUS.PROCESSING,
    date: '2026-02-25',
    estimatedDelivery: '2026-02-28',
  },
  {
    id: 'ORD-2340',
    franchise: 'Riverside Brew #08',
    franchiseId: 'FR-008',
    supplier: 'Equipment Express',
    supplierApproved: true,
    items: ['Espresso Machine Parts', 'Grinder Blades'],
    amount: 3200,
    status: ORDER_STATUS.SHIPPED,
    date: '2026-02-25',
    estimatedDelivery: '2026-02-26',
  },
  {
    id: 'ORD-2339',
    franchise: 'City Center #15',
    franchiseId: 'FR-015',
    supplier: 'Global Coffee Supply',
    supplierApproved: true,
    items: ['Robusta Beans (75kg)', 'Syrups', 'Milk (200L)'],
    amount: 6100,
    status: ORDER_STATUS.DELIVERED,
    date: '2026-02-24',
    estimatedDelivery: '2026-02-25',
  },
  {
    id: 'ORD-2338',
    franchise: 'Harbor View #22',
    franchiseId: 'FR-022',
    supplier: 'Quick Supply Ltd.',
    supplierApproved: false,
    items: ['Coffee Beans (30kg)'],
    amount: 2950,
    status: ORDER_STATUS.BLOCKED,
    date: '2026-02-24',
    estimatedDelivery: 'N/A',
  },
  {
    id: 'ORD-2337',
    franchise: 'Sunset Cafe #31',
    franchiseId: 'FR-031',
    supplier: 'Premium Beans Co.',
    supplierApproved: true,
    items: ['Arabica Beans (100kg)', 'Tea Supplies'],
    amount: 8500,
    status: ORDER_STATUS.PROCESSING,
    date: '2026-02-23',
    estimatedDelivery: '2026-02-27',
  },
];

export function getOrders({ role, userId }: { role?: string; userId?: string } = {}) {
  const normalizedRole = (role ?? '').toLowerCase();
  const effectiveUserId = userId ?? 'customer-1';

  if (normalizedRole === 'admin') {
    // Admin can manage supplier/franchise orders
    return mockOrders.filter((order) => order.id.startsWith('ORD-'));
  }

  if (normalizedRole === 'customer') {
    // Customer only sees their own orders
    const targetCustomerId = effectiveUserId.toLowerCase();
    return mockOrders.filter((order) => (order.customerId ?? '').toLowerCase() === targetCustomerId);
  }

  // Fallback: return no orders
  return [];
}
