import { MainLayout } from './MainLayout';
import { adminNavItems } from './adminMenu';
import { useAuth } from '../../context/AuthContext';

export function Layout() {
    const { user } = useAuth();

    const adminUser = {
        name: user?.username ?? 'John Anderson',
        role: user?.role ?? 'Admin',
        email: user?.email ?? 'john.anderson@capitalcoffee.com',
        avatar:
            user?.username?.split(' ').map((w) => w[0]).join('').toUpperCase() || 'JA',
    };

    return (<MainLayout navItems={adminNavItems} portalLabel="Supply Chain Hub" user={adminUser} searchPlaceholder="Search orders, inventory, franchises..." profilePath="/admin/profile" settingsPath="/admin/settings"/>);
}
