import { useParams } from 'react-router-dom';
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
    const { supplierId } = useParams(); 
    const { user } = useAuth(); 
    const currentSupplierId = supplierId || user?.id || '';

    return (
        <MainLayout
            navItems={getSupplierNavItems(currentSupplierId)}
            portalLabel="Supplier Portal"
            user={supplierUser}
            searchPlaceholder="Search products..."
            profilePath="/supplier/profile"
            settingsPath="/supplier/settings"
        />
    );
}