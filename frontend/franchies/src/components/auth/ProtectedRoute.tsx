import { Navigate, Outlet } from 'react-router-dom';

export interface RouteProps {
  role: string[];
}

const ProtectedRoute = ({role}: RouteProps) => {
    const rawUser =
      localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      localStorage.getItem("auth_user") ||
      sessionStorage.getItem("auth_user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const token =
      localStorage.getItem("accessToken") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("token");

    // Check if user is authenticated
    if (!token || !user){
        return <Navigate to="/login" replace />;
    }

    const roleName = String(
      user.roleName ||
      user.role ||
      localStorage.getItem("role") ||
      sessionStorage.getItem("role") ||
      ""
    ).toLowerCase().replace(/^role_/, "");

    // Check if user has required role
    if (!role.map((item) => item.toLowerCase()).includes(roleName)) {
        return <Navigate to="/403" replace />;
  }
    return <Outlet />;
}


export default ProtectedRoute
