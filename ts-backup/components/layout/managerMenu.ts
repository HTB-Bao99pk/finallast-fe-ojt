import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart2,
  Package,
  CalendarDays,
  Building2,
  SlidersHorizontal,
  Clock,
  RefreshCw,
} from 'lucide-react';
import type { NavItem } from './MainLayout';

export const managerNavItems: NavItem[] = [
  { path: '/manager',                    label: 'Dashboard',         icon: LayoutDashboard },
  { path: '/manager/staff',              label: 'Staff Management',  icon: Users },
  { path: '/manager/operations',         label: 'Daily Operations',  icon: ClipboardList },
  { path: '/manager/sales',              label: 'Sales Report',      icon: BarChart2 },
  { path: '/manager/inventory',          label: 'Store Inventory',   icon: Package },
  { path: '/manager/schedule',           label: 'Schedule',          icon: CalendarDays },
  { path: '/manager/franchises',         label: 'Franchise List',    icon: Building2 },
  { path: '/manager/franchise-config',   label: 'Store Config',      icon: SlidersHorizontal },
  { path: '/manager/opening-hours',      label: 'Opening Hours',     icon: Clock },
  { path: '/manager/supplier-request',   label: 'Supplier Request',  icon: RefreshCw },
  // Profile moved to account dropdown; remove from sidebar
];
