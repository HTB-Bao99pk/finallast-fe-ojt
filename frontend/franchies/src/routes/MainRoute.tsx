import { createBrowserRouter } from "react-router-dom";

import { GuestLayout } from "../components/layout/GuestLayout";
import { Layout } from "../components/layout/Layout";
import { CustomerLayout } from "../components/layout/CustomerLayout";
import { ManagerLayout } from "../components/layout/ManagerLayout";
import { StaffLayout } from "../components/layout/StaffLayout";
import { SupplierLayout } from "../components/layout/SupplierLayout";

import NotFound, { ErrorBoundary } from "../pages/NotFound";
import { Profile } from "../components/Profile";
import { Settings } from "../components/Settings";

import { Login } from "../pages/auth/Login";
import { Register } from "../pages/auth/Register";
import { ForgotPassword } from "../pages/auth/ForgotPassword";
import { ResetPassword } from "../pages/auth/ResetPassword";

import GuestPage from "../pages/guest/GuestPage";
import AboutPage from "../pages/guest/AboutPage";

import { Dashboard } from "../pages/admin/Dashboard";
import CouponManagement from "../pages/admin/Coupon/CouponManagement";
import PromotionManagement from "../pages/admin/Promotion/PromotionManagement";
import LoyaltyPage from "../pages/admin/LoyaltyPage";
import RewardPage from "../pages/admin/Reward/RewardPage";
import RedeemPage from "../pages/admin/Redeem/RedeemPage";
import ReportsPage from "../pages/admin/Reports/ReportsPage";
import InventoryItem from "../pages/admin/inventory/InventoryItem";
import StockRequestHistoryPage from "../pages/admin/inventory/StockRequestHistoryPage";
import { CustomerLoyalty } from "../pages/admin/CustomerLoyalty";
import { FranchiseList } from "../pages/admin/franchise/FranchiseList";
import { FranchiseDetail } from "../pages/admin/franchise/FranchiseDetail";
import { FranchiseStaffPage } from "../pages/admin/franchise/FranchiseStaffPage";
import { ContractList } from "../pages/admin/contract/ContractList";
import { ContractDetail } from "../pages/admin/contract/ContractDetail";
import { OperationalConfig } from "../pages/admin/OperationalConfig";
import { WarehouseMapping } from "../pages/admin/WarehouseMapping";
import { SupplierMappingApproval } from "../pages/admin/SupplierMappingApproval";
import { Notification } from "../pages/admin/Notification";
import UserManagement from "../pages/admin/UserManagement";

import WarehouseDashboard from "../pages/admin/warehouse/Dashboard";
import Warehouse from "../pages/admin/warehouse/Warehouse";
import Category from "../pages/admin/warehouse/Category";
import Item from "../pages/admin/warehouse/Item";
import Location from "../pages/admin/warehouse/Location";
import RequestPage from "../pages/admin/warehouse/RequestPage";
import RequestHistoryPage from "../pages/admin/warehouse/RequestHistoryPage";
import WarehouseRequestPage from "../pages/admin/warehouse/WarehouseRequestPage";

import CreateSupplier from "../pages/supplier/CreateSupplier";
import SupplierDetail from "../pages/supplier/SupplierDetail";
import UpdateSupplier from "../pages/supplier/UpdateSupplier";
import SupplierAuditLogs from "../pages/supplier/SupplierAuditLogs";
import ViewApprovedSupplier from "../pages/supplier/ViewApprovedSupplier";
import CompareSuppliers from "../pages/supplier/CompareSuppliers";
import SupplierList from "../pages/supplier/SupplierList";
import SupplierDashboard from "../pages/supplier/SupplierDashboardPage";
import ProductManagement from "../pages/supplier/ProductManagement";
import WarehouseRequests from "../pages/supplier/WarehouseRequests";

import { ManagerDashboard } from "../pages/manager/Dashboard";
import ManagerCheckout from "../pages/manager/ManagerCheckout";
import { StaffManagement } from "../pages/manager/StaffManagement";
import { SalesReport } from "../pages/manager/SalesReport";
import { StoreInventory } from "../pages/manager/StoreInventory";
import { Schedule } from "../pages/manager/Schedule";
import { FranchiseView } from "../pages/manager/franchise/FranchiseView";
import { FranchiseDetailView } from "../pages/manager/franchise/FranchiseDetailView";
import { FranchiseConfigPage } from "../pages/manager/franchise/FranchiseConfigPage";
import { ManagerFranchiseStaffPage } from "../pages/manager/franchise/ManagerFranchiseStaffPage";
import { OpeningHoursPage } from "../pages/manager/franchise/OpeningHoursPage";
import { SupplierRequestPage } from "../pages/manager/SupplierRequestPage";

import ShiftDashboard from "../pages/manager/shift/ShiftDashboard";
import ShiftList from "../pages/manager/shift/ShiftList";
import CreateShift from "../pages/manager/shift/CreateShift";
import UpdateShift from "../pages/manager/shift/UpdateShift";
import AssignStaff from "../pages/manager/shift/AssignStaff";

import Attendance from "../pages/manager/attendance/Attendance";
import AttendanceReport from "../pages/manager/attendance/AttendanceReport";
import ShiftAttendance from "../pages/manager/attendance/ShiftAttendance";
import StaffAttendanceHistory from "../pages/manager/attendance/StaffAttendanceHistory";

import StaffList from "../pages/manager/staff/StaffList";
import CreateStaff from "../pages/manager/staff/CreateStaff";
import UpdateStaff from "../pages/manager/staff/UpdateStaff";
import StaffSchedules from "../pages/manager/staff/StaffSchedules";

import StaffDashboard from "../pages/staff/StaffDashboard";
import StaffScheduleView from "../pages/staff/StaffScheduleView";
import StaffAttendanceView from "../pages/staff/StaffAttendanceView";
import StaffReportView from "../pages/staff/StaffReportView";
import OrderCODPage from "../pages/staff/OrderCODPage";

import CustomerHomePage from "../pages/customer/HomePage";
import MyOrdersPage from "../pages/customer/MyOrdersPage";
import TrackDeliveryPage from "../pages/customer/TrackDeliveryPage";
import NearbyStoresPage from "../pages/customer/NearbyStoresPage";
import RewardsPage from "../pages/customer/RewardsPage";
import MembershipPage from "../pages/customer/MembershipPage";
import NotificationPage from "../pages/customer/NotificationPage";
import CustomerPortalPage from "../pages/customer/CustomerPortalPage";
import Checkout from "../pages/customer/payment/Checkout";
import Invoice from "../pages/customer/payment/Invoice";
import PaymentSuccess from "../pages/PaymentSucess";
import PaymentFailed from "../pages/PaymentFailed";

import CreateSupplierProduct from "@/pages/supplier/CreateSupplierProduct";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: GuestLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: GuestPage },
      { path: "about", Component: AboutPage },
      { path: "register", Component: Register },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/login",
    Component: Login,
    ErrorBoundary,
  },
  {
    path: "/forgot-password",
    Component: ForgotPassword,
    ErrorBoundary,
  },
  {
    path: "/reset-password",
    Component: ResetPassword,
    ErrorBoundary,
  },
  {
    path: "/payment-success",
    Component: PaymentSuccess,
    ErrorBoundary,
  },
  {
    path: "/payment-failed",
    Component: PaymentFailed,
    ErrorBoundary,
  },
  {
    path: "/invoice",
    Component: Invoice,
    ErrorBoundary,
  },
  {
    path: "/admin",
    Component: Layout,
    ErrorBoundary,
    children: [
      { index: true, Component: Dashboard },
      { path: "coupons", Component: CouponManagement },
      { path: "promotions", Component: PromotionManagement },
      { path: "loyalty", Component: LoyaltyPage },
      { path: "rewards", Component: RewardPage },
      { path: "redeem", Component: RedeemPage },
      { path: "reports", Component: ReportsPage },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "inventory", Component: InventoryItem },
      { path: "inventory/request-history", Component: StockRequestHistoryPage },
      { path: "customer-loyalty", Component: CustomerLoyalty },
      { path: "franchises", Component: FranchiseList },
      { path: "franchise-detail", Component: FranchiseDetail },
      { path: "franchise-staff/:id", Component: FranchiseStaffPage },
      { path: "contracts", Component: ContractList },
      { path: "contract-detail", Component: ContractDetail },
      { path: "op-config", Component: OperationalConfig },
      { path: "warehouse-mapping", Component: WarehouseMapping },
      { path: "supplier-approval", Component: SupplierMappingApproval },
      { path: "notification", Component: Notification },
      { path: "users", Component: UserManagement },
      { path: "warehouse", Component: WarehouseDashboard },
      { path: "warehouse/list", Component: Warehouse },
      { path: "warehouse/category", Component: Category },
      { path: "warehouse/item", Component: Item },
      { path: "warehouse/location", Component: Location },
      { path: "warehouse/request", Component: RequestPage },
      { path: "warehouse/request-history", Component: RequestHistoryPage },
      { path: "warehouse/warehouse-request", Component: WarehouseRequestPage },
      { path: "suppliers", Component: SupplierList },
      { path: "suppliers/dashboard", Component: SupplierDashboard },
      { path: "suppliers/create", Component: CreateSupplier },
      { path: "suppliers/approved", Component: ViewApprovedSupplier },
      { path: "suppliers/:id", Component: SupplierDetail },
      { path: "suppliers/update/:id", Component: UpdateSupplier },
      { path: "suppliers/:id/audit", Component: SupplierAuditLogs },
      { path: "suppliers/compare/:productId", Component: CompareSuppliers },
      { path: "products", Component: ProductManagement },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/customer",
    Component: CustomerLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: CustomerHomePage },
      { path: "orders", Component: MyOrdersPage },
      { path: "tracking", Component: TrackDeliveryPage },
      { path: "stores", Component: NearbyStoresPage },
      { path: "rewards", Component: RewardsPage },
      { path: "membership", Component: MembershipPage },
      { path: "portal", Component: CustomerPortalPage },
      { path: "notification", Component: NotificationPage },
      { path: "checkout", Component: Checkout },
      { path: "invoice", Component: Invoice },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/manager",
    Component: ManagerLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: ManagerDashboard },
      { path: "checkout", Component: ManagerCheckout },
      { path: "staff", Component: StaffList },
      { path: "staff/overview", Component: StaffManagement },
      /* DailyOperations page removed */
      { path: "sales", Component: SalesReport },
      { path: "inventory", Component: StoreInventory },
      { path: "schedule", Component: Schedule },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "franchises", Component: FranchiseView },
      { path: "franchise-detail", Component: FranchiseDetailView },
      { path: "franchise-config", Component: FranchiseConfigPage },
      { path: "franchise-staff/:id", Component: ManagerFranchiseStaffPage },
      { path: "opening-hours", Component: OpeningHoursPage },
      { path: "supplier-request", Component: SupplierRequestPage },
      { path: "shifts", Component: ShiftList },
      { path: "shifts/dashboard", Component: ShiftDashboard },
      { path: "shifts/create", Component: CreateShift },
      { path: "shifts/update/:id", Component: UpdateShift },
      { path: "shifts/:id/assign", Component: AssignStaff },
      { path: "attendance", Component: Attendance },
      { path: "attendance/report", Component: AttendanceReport },
      { path: "attendance/history", Component: StaffAttendanceHistory },
      { path: "attendance/:shiftId", Component: ShiftAttendance },
      { path: "staff/list", Component: StaffList },
      { path: "staff/create", Component: CreateStaff },
      { path: "staff/update/:id", Component: UpdateStaff },
      { path: "staff/schedules", Component: StaffSchedules },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/staff",
    Component: StaffLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: StaffDashboard },
      { path: "schedule", Component: StaffScheduleView },
      { path: "attendance", Component: StaffAttendanceView },
      { path: "report", Component: StaffReportView },
      { path: "orders", Component: OrderCODPage },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/supplier",
    Component: SupplierLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: ProductManagement },
      { path: "products", Component: ProductManagement },
      { path: "warehouse-requests", Component: WarehouseRequests },
      { path: "products/create", Component: CreateSupplierProduct },
      { path: ":supplierId/products", Component: ProductManagement },
      { path: ":supplierId/products/create", Component: CreateSupplierProduct },
      { path: "compare/:productId", Component: CompareSuppliers },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
]);
