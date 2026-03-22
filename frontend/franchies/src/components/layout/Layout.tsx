import { MainLayout } from './MainLayout';
import { adminNavItems } from './adminMenu';
import { useAuth } from '../../context/AuthContext';

export function Layout() {
    const { user } = useAuth();
    const loginUser = user?.raw?.user || user || {};
    const displayName = loginUser?.name || user?.username || 'Admin';
    const displayEmail = loginUser?.email || 'admin@example.com';
    const displayRole = String(loginUser?.role || user?.role || 'ADMIN');
    const avatar = String(displayName || displayEmail || 'A').trim().charAt(0).toUpperCase();

    return (
        <MainLayout 
            navItems={adminNavItems} 
            portalLabel="Supply Chain Hub" 
            user={{
                name: displayName,
                role: displayRole,
                email: displayEmail,
                avatar,
            }} 
            searchPlaceholder="Search orders, inventory, franchises..." 
            profilePath="/admin/profile" 
            settingsPath="/admin/settings"
        />
    );
}
