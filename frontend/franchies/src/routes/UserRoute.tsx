import { Navigate, Outlet } from 'react-router-dom';

const UserRoute = () => {
  // TODO: Replace with actual authentication logic
  const isAuthenticated = true; // Mock authentication - get from auth context/store

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default UserRoute;
