import { ClipboardList, Package } from 'lucide-react';

export const getSupplierNavItems = () => [
    { path: '/supplier/products', label: 'My Products', icon: Package },
    { path: '/supplier/warehouse-requests', label: 'Warehouse Requests', icon: ClipboardList },
];