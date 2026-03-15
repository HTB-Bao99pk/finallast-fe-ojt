import { LayoutDashboard, ShoppingCart, Package, Store, Heart, Database, Shield, Building2, FileText, SlidersHorizontal, Warehouse, ShieldCheck, Truck, Users, Lock } from 'lucide-react';
export const adminNavItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/users', label: 'User Management', icon: Users },
    { path: '/admin/roles', label: 'Role Management', icon: Shield },
    { path: '/admin/permissions', label: 'Permissions', icon: Lock },
    { path: '/admin/franchises', label: 'Franchise Management', icon: Building2 },
    { path: '/admin/contracts', label: 'Contracts', icon: FileText },
    { path: '/admin/op-config', label: 'Operational Config', icon: SlidersHorizontal },
    { path: '/admin/warehouse-mapping', label: 'Warehouse Mapping', icon: Warehouse },
    { path: '/admin/supplier-approval', label: 'Supplier Approval', icon: ShieldCheck },
    { path: '/admin/suppliers', label: 'Supplier Management', icon: Truck },
    { path: '/admin/products', label: 'Product Management', icon: Package },
    { path: '/admin/orders', label: 'Order Management', icon: ShoppingCart },
    { path: '/admin/inventory', label: 'Inventory & Supply', icon: Package },
    { path: '/admin/franchise', label: 'Franchise Operations', icon: Store },
    { path: '/admin/loyalty', label: 'Customer Loyalty', icon: Heart },
    { path: '/admin/erp', label: 'ERP & POS', icon: Database },
    { path: '/admin/compliance', label: 'Compliance', icon: Shield },
    // Settings moved to account dropdown
];
