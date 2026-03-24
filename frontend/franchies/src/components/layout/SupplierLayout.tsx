import { MainLayout } from './MainLayout';
import { getSupplierNavItems } from './supplierMenu';
import { useAuth } from '../../context/AuthContext'; 

const supplierUser = {
    name: 'Supplier Portal',
    role: 'Supplier',
    email: 'supplier@capitalcoffee.com',
    avatar: 'SP',
};

export function SupplierLayout() {
    const { user } = useAuth(); 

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
