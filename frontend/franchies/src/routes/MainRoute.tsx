import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "../pages/homePage";
import RedeemPoints from "../pages/RedeemPoints";
import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/admin/Dashboard";
import CouponManagement from "../pages/admin/CouponManagement";
import PromotionManagement from "../pages/admin/PromotionManagement";
import LoyaltyPage from "../pages/admin/LoyaltyPage";
import StaffScanPage from "../pages/staff/StaffScanQRPage";
import RewardPage from "../pages/admin/RewardPage";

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

        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/redeem" element={<RedeemPoints />} />
        <Route path="/staff/scan" element={<StaffScanPage />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="coupons" element={<CouponManagement />} />
          <Route path="promotions" element={<PromotionManagement />} />
          <Route path="loyalty" element={<LoyaltyPage />} />
          <Route path="rewards" element={<RewardPage />} />

          {/* Warehouse */}
          <Route path="warehouse" element={<DashboardWarehouse />} />
          <Route path="warehouse/warehouses" element={<Warehouse />} />
          <Route path="warehouse/categories" element={<Category />} />
          <Route path="warehouse/items" element={<Item />} />
          <Route path="warehouse/locations" element={<Location />} />
          <Route path="warehouse/requests" element={<RequestPage />} />
          <Route path="warehouse/history" element={<RequestHistoryPage />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default MainRoute;