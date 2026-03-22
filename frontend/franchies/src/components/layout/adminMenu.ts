import { LayoutDashboard, ShoppingCart, Package, Store, Heart, Database, Shield, Building2, FileText, SlidersHorizontal, Warehouse, ShieldCheck, Truck, Bell, Users } from 'lucide-react';
export const adminNavItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/notification', label: 'Notifications', icon: Bell },
    { path: '/admin/franchises', label: 'Franchise Management', icon: Building2 },
    { path: '/admin/contracts', label: 'Contracts', icon: FileText },
    { path: '/admin/op-config', label: 'Operational Config', icon: SlidersHorizontal },
    { path: '/admin/warehouse-mapping', label: 'Warehouse Mapping', icon: Warehouse },
    { path: '/admin/warehouse', label: 'Warehouse Management', icon: Warehouse },
    { path: '/admin/suppliers', label: 'Supplier Management', icon: Truck },
    { path: '/admin/products', label: 'Product Management', icon: Package },
    { path: '/admin/orders', label: 'Order Management', icon: ShoppingCart },
    { path: '/admin/users', label: 'User Management', icon: Users },
    { path: '/admin/inventory', label: 'Inventory & Supply', icon: Package },
    { path: '/admin/franchise', label: 'Franchise Operations', icon: Store },
    { path: '/admin/loyalty', label: 'Customer Loyalty', icon: Heart },
    { path: '/admin/erp', label: 'ERP & POS', icon: Database },
    { path: '/admin/compliance', label: 'Compliance', icon: Shield },
    // Settings moved to account dropdown
];
