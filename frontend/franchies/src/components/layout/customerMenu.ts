import { Home, Receipt, Package, MapPin, TicketPercent, Star, User, } from 'lucide-react';
import { Home, Receipt, Package, MapPin, TicketPercent, Star, Bell } from 'lucide-react';
export const customerNavItems = [
    { path: '/customer', label: 'Home', icon: Home },
    { path: '/customer/portal', label: 'My Portal', icon: User },
    { path: '/customer/orders', label: 'My Orders', icon: Receipt },
    { path: '/customer/tracking', label: 'Track Delivery', icon: Package },
    { path: '/customer/stores', label: 'Nearby Stores', icon: MapPin },
    { path: '/customer/rewards', label: 'Rewards & Offers', icon: TicketPercent },
    { path: '/customer/membership', label: 'Membership', icon: Star },
    { path: '/customer/notification', label: 'Notifications', icon: Bell },
    // Profile moved to account dropdown; keep sidebar clean
];
