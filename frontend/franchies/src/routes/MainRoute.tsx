import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/HomePage";
import RedeemPoints from "../pages/customer/RedeemPoint/RedeemPoints";
import AdminLayout from "../layouts/admin/AdminLayout";
import Dashboard from "../pages/admin/Dashboard";
import CouponManagement from "../pages/admin/Coupon/CouponManagement";
import PromotionManagement from "../pages/admin/Promotion/PromotionManagement";
import LoyaltyPage from "../pages/admin/LoyaltyPage";
import StaffScanPage from "../pages/staff/ScanQR/StaffScanQRPage";
import RewardPage from "../pages/admin/Reward/RewardPage";

// Supplier
import SupplierList from "../pages/supplier/SupplierList";
import CreateSupplier from "../pages/supplier/CreateSupplier";
import SupplierDetail from "../pages/supplier/SupplierDetail";
import UpdateSupplier from "../pages/supplier/UpdateSupplier";
import SupplierAuditLogs from "../pages/supplier/SupplierAuditLogs";
import ProductManagement from "../pages/supplier/ProductManagement";
import CreateSupplierProduct from "../pages/supplier/CreateSupplierProduct";

// Warehouse
import Warehouse from "../pages/admin/warehouse/Warehouse";
import DashboardWarehouse from "../pages/admin/warehouse/Dashboard";
import Category from "../pages/admin/warehouse/Category";
import Item from "../pages/admin/warehouse/Item";
import Location from "../pages/admin/warehouse/Location";
import RequestPage from "../pages/admin/warehouse/RequestPage";
import RequestHistoryPage from "../pages/admin/warehouse/RequestHistoryPage";

const MainRoute = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- Public Routes --- */}
        <Route path="/" element={<HomePage />} />
        <Route path="/redeem" element={<RedeemPoints />} />
        <Route path="/staff/scan" element={<StaffScanPage />} />

        {/* --- Admin Routes --- */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="coupons" element={<CouponManagement />} />
          <Route path="promotions" element={<PromotionManagement />} />
          <Route path="loyalty" element={<LoyaltyPage />} />
          <Route path="rewards" element={<RewardPage />} />

          <Route path="transactions" element={<div style={{ padding: "2rem" }}>Coming Soon</div>} />
          <Route path="customers" element={<div style={{ padding: "2rem" }}>Coming Soon</div>} />
          <Route path="settings" element={<div style={{ padding: "2rem" }}>Coming Soon</div>} />

          {/* Supplier routes */}
          <Route path="suppliers" element={<SupplierList />} />
          <Route path="suppliers/create" element={<CreateSupplier />} />
          <Route path="suppliers/:id" element={<SupplierDetail />} />
          <Route path="suppliers/update/:id" element={<UpdateSupplier />} />
          <Route path="suppliers/:id/audit" element={<SupplierAuditLogs />} />

          {/* Warehouse routes */}
          <Route path="warehouse" element={<DashboardWarehouse />} />
          <Route path="warehouse/warehouses" element={<Warehouse />} />
          <Route path="warehouse/categories" element={<Category />} />
          <Route path="warehouse/items" element={<Item />} />
          <Route path="warehouse/locations" element={<Location />} />
          <Route path="warehouse/requests" element={<RequestPage />} />
          <Route path="warehouse/history" element={<RequestHistoryPage />} />
        </Route>

        {/* Supplier Product Routes */}
        <Route path="/supplier/:supplierId/products" element={<ProductManagement />} />
        <Route path="/supplier/:supplierId/products/create" element={<CreateSupplierProduct />} />
        <Route path="/admin/suppliers/:supplierId/products" element={<ProductManagement />} />
        <Route path="/admin/suppliers/:supplierId/products/create" element={<CreateSupplierProduct />} />
      </Routes>
    </BrowserRouter>
  );
};

export default MainRoute;