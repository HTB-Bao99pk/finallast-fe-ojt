import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Store,
  Heart,
  Database,
  Shield,
  Building2,
  FileText,
  SlidersHorizontal,
  Warehouse,
  ShieldCheck,
} from 'lucide-react';
import type { NavItem } from './MainLayout';

export const adminNavItems: NavItem[] = [
  { path: '/admin',                   label: 'Dashboard',            icon: LayoutDashboard },
  { path: '/admin/franchises',        label: 'Franchise Management',       icon: Building2 },
  { path: '/admin/contracts',         label: 'Contracts',            icon: FileText },
  { path: '/admin/op-config',         label: 'Operational Config',   icon: SlidersHorizontal },
  { path: '/admin/warehouse-mapping', label: 'Warehouse Mapping',    icon: Warehouse },
  { path: '/admin/supplier-approval', label: 'Supplier Approval',    icon: ShieldCheck },
  { path: '/admin/orders',            label: 'Order Management',     icon: ShoppingCart },
  { path: '/admin/inventory',         label: 'Inventory & Supply',   icon: Package },
  { path: '/admin/franchise',         label: 'Franchise Operations', icon: Store },
  { path: '/admin/loyalty',           label: 'Customer Loyalty',     icon: Heart },
  { path: '/admin/erp',               label: 'ERP & POS',            icon: Database },
  { path: '/admin/compliance',        label: 'Compliance',           icon: Shield },
  // Settings moved to account dropdown
];
