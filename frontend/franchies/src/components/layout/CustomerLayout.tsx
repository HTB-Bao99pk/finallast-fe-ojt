import { useAuth } from '../../context/AuthContext';
import { MainLayout } from './MainLayout';
import { customerNavItems } from './customerMenu';

export function CustomerLayout() {
    const { user } = useAuth();

    const displayUser = {
        name: user?.username || 'Customer',
        role: 'Member',
        email: user?.raw?.email || 'customer@example.com',
        avatar: (user?.username || 'C').charAt(0).toUpperCase(),
    };

    return (<MainLayout 
        navItems={customerNavItems} 
        portalLabel="Customer Portal" 
        user={displayUser} 
        searchPlaceholder="Search orders, stores, products..." 
        profilePath="/customer/portal" 
        settingsPath="/customer/settings"
    />);
}
