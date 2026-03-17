import { LayoutDashboard, Users, ClipboardList, BarChart2, Package, CalendarDays, Building2, SlidersHorizontal, Clock, RefreshCw, CalendarClock, UserCheck, } from 'lucide-react';
export const managerNavItems = [
    { path: '/manager', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/manager/staff/list', label: 'Staff Management', icon: Users },
    { path: '/manager/staff/schedules', label: 'Staff Schedules', icon: CalendarClock },
    { path: '/manager/shifts', label: 'Shift Management', icon: Clock },
    { path: '/manager/attendance', label: 'Attendance', icon: UserCheck },
    { path: '/manager/operations', label: 'Daily Operations', icon: ClipboardList },
    { path: '/manager/sales', label: 'Sales Report', icon: BarChart2 },
    { path: '/manager/inventory', label: 'Store Inventory', icon: Package },
    { path: '/manager/schedule', label: 'Schedule', icon: CalendarDays },
    { path: '/manager/franchises', label: 'Franchise List', icon: Building2 },
    { path: '/manager/franchise-config', label: 'Store Config', icon: SlidersHorizontal },
    { path: '/manager/opening-hours', label: 'Opening Hours', icon: Clock },
    { path: '/manager/supplier-request', label: 'Supplier Request', icon: RefreshCw },
    // Profile moved to account dropdown; remove from sidebar
];
