import { MainLayout } from './MainLayout';
import { managerNavItems } from './managerMenu';

export function ManagerLayout() {
    return (<MainLayout navItems={managerNavItems} portalLabel="Store Manager Portal" searchPlaceholder="Search staff, orders, inventory..." profilePath="/manager/profile" settingsPath="/manager/settings"/>);
}
