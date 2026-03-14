import { MainLayout } from './MainLayout';
import { supplierNavItems } from './supplierMenu';

const supplierUser = {
    name: 'Supplier Portal',
    role: 'Supplier',
    email: 'supplier@capitalcoffee.com',
    avatar: 'SP',
};

export function SupplierLayout() {
    return (
        <MainLayout
            navItems={supplierNavItems}
            portalLabel="Supplier Portal"
            user={supplierUser}
            searchPlaceholder="Search products..."
            profilePath="/supplier/profile"
            settingsPath="/supplier/settings"
        />
    );
}
