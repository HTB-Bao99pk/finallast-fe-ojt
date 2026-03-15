import { MainLayout } from './MainLayout';
import { customerNavItems } from './customerMenu';

export function CustomerLayout() {
    return (<MainLayout navItems={customerNavItems} portalLabel="Customer Portal" searchPlaceholder="Search orders, stores, products..." profilePath="/customer/profile" settingsPath="/customer/settings"/>);
}
