import {
  Home,
  Receipt,
  Package,
  MapPin,
  TicketPercent,
  Star,
} from 'lucide-react';
import type { NavItem } from './MainLayout';

export const customerNavItems: NavItem[] = [
  { path: '/customer',            label: 'Home',             icon: Home },
  { path: '/customer/orders',     label: 'My Orders',        icon: Receipt },
  { path: '/customer/tracking',   label: 'Track Delivery',   icon: Package },
  { path: '/customer/stores',     label: 'Nearby Stores',    icon: MapPin },
  { path: '/customer/rewards',    label: 'Rewards & Offers', icon: TicketPercent },
  { path: '/customer/membership', label: 'Membership',       icon: Star },
  // Profile moved to account dropdown; keep sidebar clean
];
