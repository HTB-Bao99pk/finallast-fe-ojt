import { LayoutDashboard, Calendar, ClipboardCheck, BarChart2, ShoppingCart } from 'lucide-react';

export const staffNavItems = [
    { path: '/staff', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/staff/orders', label: 'Order COD (Mock)', icon: ShoppingCart },
    { path: '/staff/schedule', label: 'My Schedule', icon: Calendar },
    { path: '/staff/attendance', label: 'Attendance', icon: ClipboardCheck },
    { path: '/staff/report', label: 'My Report', icon: BarChart2 },
];
