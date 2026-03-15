import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        const redirectMap = {
            ADMIN: '/admin',
            MANAGER: '/manager',
            SUPPLIER: '/supplier/products',
            STAFF: '/staff/dashboard',
            CUSTOMER: '/customer',
        };
        return <Navigate to={redirectMap[user.role] || '/login'} replace />;
    }

    // If a child component is provided, render it (useful for wrappers).
    if (children) {
        return <>{children}</>;
    }

    // Default: render nested routes.
    return <Outlet />;
}
