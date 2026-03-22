import { MainLayout } from './MainLayout';
import { managerNavItems } from './managerMenu';
import { useAuth } from '../../context/AuthContext';

export function ManagerLayout() {
    const { user } = useAuth();
    const loginUser = user?.raw?.user || user || {};

    const displayName = loginUser?.name || user?.username || 'Manager';
    const displayEmail = loginUser?.email || 'manager@example.com';
    const displayRole = String(loginUser?.role || user?.role || 'MANAGER');
    const avatar = String(displayName || displayEmail || 'M').trim().charAt(0).toUpperCase();

    return (<MainLayout navItems={managerNavItems} portalLabel="Store Manager Portal" user={{
            name: displayName,
            role: displayRole,
            email: displayEmail,
            avatar,
        }} searchPlaceholder="Search staff, orders, inventory..." profilePath="/manager/profile" settingsPath="/manager/settings"/>);
}
