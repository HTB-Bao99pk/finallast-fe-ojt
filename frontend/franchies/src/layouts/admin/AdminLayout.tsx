import { Outlet, Link, useLocation } from "react-router-dom";
import "./AdminLayout.css";

const AdminLayout = () => {
  const location = useLocation();
  const isSupplierPage = location.pathname.startsWith('/admin/suppliers');

  // ✅ FIX: tránh /admin ăn hết active
  const isActive = (path: string) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.9 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z"/>
              </svg>
            </span>
            <div className="logo-text">
              <h3>Capital Coffee</h3>
              <p>Supply Chain Hub</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {/* DASHBOARD */}
          <Link
            to="/admin"
            className={`nav-item ${isActive("/admin") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
              </svg>
            </span>
            <span>Dashboard</span>
          </Link>

          {/* COUPON */}
          <Link
            to="/admin/coupons"
            className={`nav-item ${isActive("/admin/coupons") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 5H3c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 12H3V7h18v10z"/>
              </svg>
            </span>
            <span>Quản Lý Coupon</span>
          </Link>

          {/* PROMOTION */}
          <Link
            to="/admin/promotions"
            className={`nav-item ${isActive("/admin/promotions") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42z"/>
              </svg>
            </span>
            <span>Quản Lý Promotion</span>
          </Link>

          {/* LOYALTY */}
          <Link
            to="/admin/loyalty"
            className={`nav-item ${isActive("/admin/loyalty") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24l-7.19-.61L12 2z"/>
              </svg>
            </span>
            <span>Loyalty - Set Rule & Tiers</span>
          </Link>

          {/* REWARD */}
          <Link
            to="/admin/rewards"
            className={`nav-item ${isActive("/admin/rewards") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
              </svg>
            </span>
            <span>Quản Lý Reward</span>
          </Link>

          {/* CUSTOMER MANAGEMENT */}
          <Link
            to="/admin/customers"
            className={`nav-item ${isActive("/admin/customers") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3z"/>
                <path d="M8 11c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3z"/>
                <path d="M16 13c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"/>
              </svg>
            </span>
            <span>Customer Management</span>
          </Link>

          {/* ✅ WAREHOUSE → DASHBOARD */}
          <Link 
            to="/admin/warehouse"
            className={`nav-item ${isActive("/admin/warehouse") ? "active" : ""}`}
            >
              <span className="nav-icon">📦</span>
              <span>Warehouse Management</span>
          </Link>

          {/* TRANSACTION */}
          <Link
            to="/admin/transactions"
            className={`nav-item ${isActive("/admin/transactions") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 3h18v2H3zm0 4h18v2H3zm0 4h18v2H3zm0 4h18v2H3z"/>
              </svg>
            </span>
            <span>Lịch Sử Giao Dịch</span>
          </Link>
                    <Link to="/admin/suppliers" className={`nav-item ${isActive('/admin/suppliers') ? 'active' : ''}`}>
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
            </span>
            <span>Quản Lý Nhà Cung Cấp</span>
          </Link>

          {/* PRODUCT MANAGEMENT */}
          <Link
            to="/admin/products"
            className={`nav-item ${isActive("/admin/products") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54-1.41-1.41L10 17l7-8.46z"/>
              </svg>
            </span>
            <span>Quản Lý Sản Phẩm</span>
          </Link>

          {/* SETTINGS */}
          <Link
            to="/admin/settings"
            className={`nav-item ${isActive("/admin/settings") ? "active" : ""}`}
          >
            <span className="nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58-1.92-3.32-2.39.96a7.025 7.025 0 0 0-1.62-.94l-.36-2.54h-3.84l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96-1.92 3.32 2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58 1.92 3.32 2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54h3.84l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96 1.92-3.32-2.01-1.58z"/>
              </svg>
            </span>
            <span>Cài Đặt</span>
          </Link>
        </nav>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <input
              type="text"
              placeholder="Search orders, inventory, franchises..."
              className="search-input"
            />
          </div>

          <div className="header-right">
            <button className="notification-btn">
              🔔
              <span className="badge">3</span>
            </button>

            <div className="user-profile">
              <div className="user-info">
                <span className="user-name">John Anderson</span>
                <span className="user-role">Admin</span>
              </div>
              <div className="user-avatar">JA</div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className={`admin-content ${isSupplierPage ? 'admin-content--flush' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;