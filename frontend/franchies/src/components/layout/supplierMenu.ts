import { Package } from 'lucide-react';

// Dùng function để có thể nhận ID và truyền vào đường dẫn
export const getSupplierNavItems = (supplierId: string | number) => [
    { path: `/supplier/${supplierId}/products`, label: 'My Products', icon: Package },
];