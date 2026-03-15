import { MainLayout } from './MainLayout';
import { supplierNavItems } from './supplierMenu';

export function SupplierLayout() {
    return (
        <MainLayout
            navItems={supplierNavItems}
            portalLabel="Supplier Portal"
            searchPlaceholder="Search products..."
            profilePath="/supplier/profile"
            settingsPath="/supplier/settings"
        />
    );
}
