import { Outlet, useLocation } from "react-router-dom";
import SideBar from "../../components/layout/SideBar";

const AdminLayout = () => {
  const location = useLocation();
  const userRole = location.pathname.startsWith("/manager")
    ? "manager"
    : location.pathname.startsWith("/staff")
      ? "staff"
      : location.pathname.startsWith("/supplier")
        ? "supplier"
        : "admin";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <div className="flex flex-1">
        <SideBar userRole={userRole} />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
