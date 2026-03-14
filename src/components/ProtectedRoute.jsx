import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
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
        };
        return <Navigate to={redirectMap[user.role] || '/login'} replace />;
    }

    return <Outlet />;
}
