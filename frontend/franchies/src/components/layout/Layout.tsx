import { MainLayout } from './MainLayout';
import { adminNavItems } from './adminMenu';

const adminUser = {
    name: 'John Anderson',
    role: 'Admin',
    email: 'john.anderson@capitalcoffee.com',
    avatar: 'JA',
};

export function Layout() {
    return (
        <MainLayout 
            navItems={adminNavItems} 
            portalLabel="Supply Chain Hub" 
            user={adminUser} 
            searchPlaceholder="Search orders, inventory, franchises..." 
            profilePath="/admin/profile" 
            settingsPath="/admin/settings"
        />
    );
}
