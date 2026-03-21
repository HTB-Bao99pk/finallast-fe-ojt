import { MainLayout } from './MainLayout';
import { getSupplierNavItems } from './supplierMenu';

const supplierUser = {
    name: 'Supplier Portal',
    role: 'Supplier',
    email: 'supplier@capitalcoffee.com',
    avatar: 'SP',
};

export function SupplierLayout() {
    return (
        <MainLayout
            navItems={getSupplierNavItems()}
            portalLabel="Supplier Portal"
            user={supplierUser}
            searchPlaceholder="Search products..."
            profilePath="/supplier/profile"
            settingsPath="/supplier/settings"
        />
    );
}