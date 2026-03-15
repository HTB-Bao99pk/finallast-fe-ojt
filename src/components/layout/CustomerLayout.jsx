import { MainLayout } from './MainLayout';
import { customerNavItems } from './customerMenu';
import { useAuth } from '../../context/AuthContext';

export function CustomerLayout() {
    const { user } = useAuth();

    const customerUser = {
        name: user?.username ?? 'John Doe',
        role: user?.role ?? 'Member',
        email: user?.email ?? 'john.doe@example.com',
        avatar:
            user?.username?.split(' ').map((w) => w[0]).join('').toUpperCase() || 'JD',
    };

    return (<MainLayout navItems={customerNavItems} portalLabel="Customer Portal" user={customerUser} searchPlaceholder="Search orders, stores, products..." profilePath="/customer/profile" settingsPath="/customer/settings"/>);
}
