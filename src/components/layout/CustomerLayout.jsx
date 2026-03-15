import { MainLayout } from './MainLayout';
import { customerNavItems } from './customerMenu';
import { useAuth } from '../../context/AuthContext';

export function CustomerLayout() {
    const { user } = useAuth();

    const customerUser = {
        name: user?.username ?? 'Customer',
        role: user?.role === 'CUSTOMER' ? 'Member' : user?.role ?? 'Member',
        email: user ? `${user.username}@capitalcoffee.com` : 'customer@example.com',
        avatar: user?.username?.slice(0, 2).toUpperCase() ?? 'JD',
    };

    return (
        <MainLayout
            navItems={customerNavItems}
            portalLabel="Customer Portal"
            user={customerUser}
            searchPlaceholder="Search orders, stores, products..."
            profilePath="/customer/profile"
            settingsPath="/customer/settings"
        />
    );
}
