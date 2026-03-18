import React from "react";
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
import SupplierList from "../pages/supplier/SupplierList";
import CreateSupplier from "../pages/supplier/CreateSupplier";
import SupplierDetail from "../pages/supplier/SupplierDetail";
import UpdateSupplier from "../pages/supplier/UpdateSupplier";
import SupplierAuditLogs from "../pages/supplier/SupplierAuditLogs";
import ProductManagement from "../pages/supplier/ProductManagement";
import CreateSupplierProduct from "../pages/supplier/CreateSupplierProduct";

const MainRoute: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/redeem" element={<RedeemPoints />} />
                <Route path="/staff/scan" element={<StaffScanPage />} />

                {/* Admin routes */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="coupons" element={<CouponManagement />} />
                    <Route path="promotions" element={<PromotionManagement />} />
                    <Route path="loyalty" element={<LoyaltyPage />} />
                    <Route path="rewards" element={<RewardPage />} />
                    <Route path="transactions" element={<div style={{padding: '2rem'}}>Lịch Sử Giao Dịch - Coming Soon</div>} />
                    <Route path="customers" element={<div style={{padding: '2rem'}}>Quản Lý Khách Hàng - Coming Soon</div>} />
                    <Route path="settings" element={<div style={{padding: '2rem'}}>Cài Đặt - Coming Soon</div>} />

                              
                    <Route path="suppliers" element={<SupplierList />} />
                    <Route path="suppliers/create" element={<CreateSupplier />} />
                    <Route path="suppliers/:id" element={<SupplierDetail />} />
                    <Route path="suppliers/update/:id" element={<UpdateSupplier />} />
                    <Route path="suppliers/:id/audit" element={<SupplierAuditLogs />} />
                </Route>

                {/* Staff routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/redeem" element={<RedeemPoints />} />
                <Route path="/staff/scan" element={<StaffScanPage />} />

                {/* Customer routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/redeem" element={<RedeemPoints />} />
                <Route path="/staff/scan" element={<StaffScanPage />} />

                {/* Supplier routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/redeem" element={<RedeemPoints />} />
                <Route path="/staff/scan" element={<StaffScanPage />} />
                <Route path="/supplier/:supplierId/products" element={<ProductManagement />} />
                <Route path="/supplier/:supplierId/products/create" element={<CreateSupplierProduct />} />
                <Route path="/admin/suppliers/:supplierId/products" element={<ProductManagement />} />
                <Route path="/admin/suppliers/:supplierId/products/create" element={<CreateSupplierProduct />} />

                {/* Manager routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/redeem" element={<RedeemPoints />} />
                <Route path="/staff/scan" element={<StaffScanPage />} />

            </Routes>
        </BrowserRouter>
    );
};

export default MainRoute;
