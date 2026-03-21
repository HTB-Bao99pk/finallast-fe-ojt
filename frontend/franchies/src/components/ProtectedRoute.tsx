import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
    const { user } = useAuth();
    const location = useLocation();
    const normalizedRole = String(user?.role || '').trim().toUpperCase().replace(/^ROLE_/, '');

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(normalizedRole)) {
        const redirectMap = {
            ADMIN: '/admin',
            MANAGER: '/manager',
            SUPPLIER: '/supplier/products',
            STAFF: '/staff/dashboard',
        };
        return <Navigate to={redirectMap[normalizedRole] || '/login'} replace />;
    }

    return <Outlet />;
}
