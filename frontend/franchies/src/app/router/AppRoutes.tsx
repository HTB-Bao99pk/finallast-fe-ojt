import { createBrowserRouter } from "react-router-dom";
// Layouts (still in components/layout)
import { GuestLayout } from "../../components/layout/GuestLayout";
import { Layout } from "../../components/layout/Layout";
import { CustomerLayout } from "../../components/layout/CustomerLayout";
import { ManagerLayout } from "../../components/layout/ManagerLayout";
import { StaffLayout } from "../../components/layout/StaffLayout";
import { SupplierLayout } from "../../components/layout/SupplierLayout";
// Shared
import NotFound, { ErrorBoundary } from "../../pages/NotFound";
import { Profile } from "../../components/Profile";
import { Settings } from "../../components/Settings";
// Auth
import { Login } from "../../pages/auth/Login";
import { Register } from "../../pages/auth/Register";
import { ForgotPassword } from "../../pages/auth/ForgotPassword";
import { VerifyOTP } from "../../pages/auth/VerifyOTP";
import { ResetPassword } from "../../pages/auth/ResetPassword";
// Guest pages
import GuestPage from "../../pages/guest/GuestPage";
import GuestCartPage from "../../pages/guest/GuestCartPage";
import GuestCheckoutPage from "../../pages/guest/GuestCheckoutPage";
import AboutPage from "../../pages/guest/AboutPage";
// Admin — generic pages
import { Dashboard } from "../../pages/admin/Dashboard";
import { OrderManagement } from "../../pages/admin/OrderManagement";
import InventoryItem from "../../pages/admin/inventory/InventoryItem";
import StockRequestHistoryPage from "../../pages/admin/inventory/StockRequestHistoryPage";
import { FranchiseOperations } from "../../features/franchise/pages/admin/FranchiseOperationsPage";
import { CustomerLoyalty } from "../../pages/admin/CustomerLoyalty";
import { ERPIntegration } from "../../pages/admin/ERPIntegration";
import { Compliance } from "../../pages/admin/Compliance";
import { FranchiseList } from "../../features/franchise/pages/admin/FranchiseListPage";
import { FranchiseDetail } from "../../features/franchise/pages/admin/FranchiseDetailPage";
import { FranchiseStaffPage } from "../../features/franchise/pages/admin/FranchiseStaffPage";
import { ContractList } from "../../pages/admin/contract/ContractList";
import { ContractDetail } from "../../pages/admin/contract/ContractDetail";
import { OperationalConfig } from "../../pages/admin/OperationalConfig";
import { WarehouseMapping } from "../../pages/admin/WarehouseMapping";
import { SupplierMappingApproval } from "../../pages/admin/SupplierMappingApproval";
import { Notification } from "../../pages/admin/Notification";


// Admin — Warehouse feature pages
import WarehouseDashboard from "../../pages/admin/warehouse/Dashboard";
import Warehouse from "../../pages/admin/warehouse/Warehouse";
import Category from "../../pages/admin/warehouse/Category";
import Item from "../../pages/admin/warehouse/Item";
import Location from "../../pages/admin/warehouse/Location";
import RequestPage from "../../pages/admin/warehouse/RequestPage";
import RequestHistoryPage from "../../pages/admin/warehouse/RequestHistoryPage";
import WarehouseRequestPage from "../../pages/admin/warehouse/Warehouserequestpage";

// Admin — Supplier feature pages
import CreateSupplier from "../../pages/supplier/CreateSupplier";
import SupplierDetail from "../../pages/supplier/SupplierDetail";
import UpdateSupplier from "../../pages/supplier/UpdateSupplier";
import SupplierAuditLogs from "../../pages/supplier/SupplierAuditLogs";
import ViewApprovedSupplier from "../../pages/supplier/ViewApprovedSupplier";
import CompareSuppliers from "../../pages/supplier/CompareSuppliers";
import SupplierList from "../../pages/supplier/SupplierList";
import SupplierDashboard from "../../pages/supplier/SupplierDashboardPage";

// Admin/Supplier — Product feature pages
import ProductManagement from "../../pages/supplier/ProductManagement";
// Admin — Customer Management pages
import AdminCustomerListPage from "../../pages/admin/customer/AdminCustomerListPage";
import AdminCustomerDetailPage from "../../pages/admin/customer/AdminCustomerDetailPage";
// Manager — generic pages
import { ManagerDashboard } from "../../pages/manager/Dashboard";
import { StaffManagement } from "../../pages/manager/StaffManagement";
import { DailyOperations } from "../../pages/manager/DailyOperations";
import { SalesReport } from "../../pages/manager/SalesReport";
import { StoreInventory } from "../../pages/manager/StoreInventory";
import { Schedule } from "../../pages/manager/Schedule";
import { FranchiseView } from "../../features/franchise/pages/manager/FranchiseViewPage";
import { FranchiseDetailView } from "../../features/franchise/pages/manager/FranchiseDetailViewPage";
import { FranchiseConfigPage } from "../../features/franchise/pages/manager/FranchiseConfigPage";
import { ManagerFranchiseStaffPage } from "../../features/franchise/pages/manager/ManagerFranchiseStaffPage";
import { OpeningHoursPage } from "../../pages/manager/franchise/OpeningHoursPage";
import { SupplierRequestPage } from "../../pages/manager/SupplierRequestPage";
// Manager — Shift feature pages
import ShiftDashboard from "../../features/shift/pages/ShiftDashboardPage";
import ShiftList from "../../features/shift/pages/ShiftListPage";
import CreateShift from "../../features/shift/pages/CreateShiftPage";
import UpdateShift from "../../features/shift/pages/UpdateShiftPage";
import AssignStaff from "../../features/shift/pages/AssignStaffPage";
// Manager — Attendance feature pages
import Attendance from "../../features/attendance/pages/AttendancePage";
import AttendanceReport from "../../features/attendance/pages/AttendanceReportPage";
import ShiftAttendance from "../../features/attendance/pages/ShiftAttendancePage";
import StaffAttendanceHistory from "../../features/attendance/pages/StaffAttendanceHistoryPage";
// Manager — Staff feature pages
import StaffList from "../../features/staff/pages/StaffListPage";
import CreateStaff from "../../features/staff/pages/CreateStaffPage";
import UpdateStaff from "../../features/staff/pages/UpdateStaffPage";
import StaffSchedules from "../../features/staff/pages/StaffSchedulesPage";
// Staff portal — feature pages
import StaffDashboard from "../../features/staff/pages/StaffDashboardPage";
import StaffScheduleView from "../../features/staff/pages/StaffScheduleViewPage";
import StaffAttendanceView from "../../features/attendance/pages/StaffAttendanceViewPage";
import StaffReportView from "../../features/attendance/pages/StaffReportViewPage";
import OrderCODPage from "../../features/order/pages/OrderCODPage";
// Customer pages
import CustomerHomePage from "../../pages/customer/HomePage";
import MyOrdersPage from "../../pages/customer/MyOrdersPage";
import CheckoutPage from "../../pages/customer/payment/Checkout";
import TrackDeliveryPage from "../../pages/customer/TrackDeliveryPage";
import NearbyStoresPage from "../../pages/customer/NearbyStoresPage";
import RewardsPage from "../../pages/customer/RewardsPage";
import MembershipPage from "../../pages/customer/MembershipPage";
import NotificationPage from "../../pages/customer/NotificationPage";
import CustomerPortalPage from "../../pages/customer/CustomerPortalPage";
import CreateSupplierProduct from "@/pages/supplier/CreateSupplierProduct";
import WarehouseRequests from "../../pages/supplier/WarehouseRequests";

import NotificationDashboardPage from "@/features/notification/pages/NotificationDashboardPage";

export const router = createBrowserRouter([
  // ── Public guest routes ────────────────────────────────────────────────────
    {
        path: "/",
        Component: GuestLayout,
        ErrorBoundary,
        children: [
            { index: true, Component: GuestPage },
            { path: "about", Component: AboutPage },
            { path: "cart", Component: GuestCartPage },
            { path: "checkout", Component: GuestCheckoutPage },
            { path: "register", Component: Register },
            { path: "*", Component: NotFound },
        ],
  },
  // ── Auth ───────────────────────────────────────────────────────────────────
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
    path: "/verify-otp",
    Component: VerifyOTP,
    ErrorBoundary,
  },
  {
    path: "/reset-password",
    Component: ResetPassword,
    ErrorBoundary,
  },
  // ── Admin portal ───────────────────────────────────────────────────────────
  {
    path: "/admin",
    Component: Layout,
    ErrorBoundary,
    children: [
      { index: true, Component: Dashboard },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "orders", Component: OrderManagement },
      { path: "inventory", Component: InventoryItem },
      { path: "inventory/request-history", Component: StockRequestHistoryPage },
      { path: "franchise", Component: FranchiseOperations },
      { path: "loyalty", Component: CustomerLoyalty },
      { path: "erp", Component: ERPIntegration },
      { path: "compliance", Component: Compliance },
      { path: "franchises", Component: FranchiseList },
      { path: "franchise-detail", Component: FranchiseDetail },
      { path: "franchise-staff/:id", Component: FranchiseStaffPage },
      { path: "contracts", Component: ContractList },
      { path: "contract-detail", Component: ContractDetail },
      { path: "op-config", Component: OperationalConfig },
      { path: "warehouse-mapping", Component: WarehouseMapping },
      { path: "supplier-approval", Component: SupplierMappingApproval },
      { path: "notification", Component: Notification },
      { path: "notifications", Component: NotificationDashboardPage },

      // Warehouse Management
      { path: "warehouse", Component: WarehouseDashboard },
      { path: "warehouse/list", Component: Warehouse },
      { path: "warehouse/category", Component: Category },
      { path: "warehouse/item", Component: Item },
      { path: "warehouse/location", Component: Location },
      { path: "warehouse/request", Component: RequestPage },
      { path: "warehouse/request-history", Component: RequestHistoryPage },
      { path: "warehouse/warehouse-request", Component: WarehouseRequestPage },
      
      // Customer Management routes
      { path: "customers", Component: AdminCustomerListPage },
      { path: "customers/:customerId/view", Component: AdminCustomerDetailPage },
      { path: "customers/:customerId/edit", Component: AdminCustomerDetailPage },
      { path: "customers/create", Component: AdminCustomerDetailPage },

      // Supplier Management routes
      { path: "suppliers", Component: SupplierList },
      { path: "suppliers/dashboard", Component: SupplierDashboard },
      { path: "suppliers/create", Component: CreateSupplier },
      { path: "suppliers/approved", Component: ViewApprovedSupplier },
      { path: "suppliers/:id", Component: SupplierDetail },
      { path: "suppliers/update/:id", Component: UpdateSupplier },
      { path: "suppliers/:id/audit", Component: SupplierAuditLogs },
      { path: "suppliers/compare/:productId", Component: CompareSuppliers },
      // Product Management routes
      { path: "products", Component: ProductManagement },
      { path: "*", Component: NotFound },
    ],
  },
  // ── Customer portal ────────────────────────────────────────────────────────
  {
    path: "/customer",
    Component: CustomerLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: CustomerHomePage },
      { path: "orders", Component: MyOrdersPage },
      { path: "payment/checkout", Component: CheckoutPage },
      { path: "tracking", Component: TrackDeliveryPage },
      { path: "stores", Component: NearbyStoresPage },
      { path: "rewards", Component: RewardsPage },
      { path: "membership", Component: MembershipPage },
      { path: "portal", Component: CustomerPortalPage }, // ← Customer self-view portal only
      { path: "notification", Component: NotificationPage },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
  // ── Manager portal ─────────────────────────────────────────────────────────
  {
    path: "/manager",
    Component: ManagerLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: ManagerDashboard },
      { path: "staff", Component: StaffList },
      { path: "staff/overview", Component: StaffManagement },
      { path: "operations", Component: DailyOperations },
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
      // Shift routes
      { path: "shifts", Component: ShiftList },
      { path: "shifts/dashboard", Component: ShiftDashboard },
      { path: "shifts/create", Component: CreateShift },
      { path: "shifts/update/:id", Component: UpdateShift },
      { path: "shifts/:id/assign", Component: AssignStaff },
      // Attendance routes
      { path: "attendance", Component: Attendance },
      { path: "attendance/report", Component: AttendanceReport },
      { path: "attendance/history", Component: StaffAttendanceHistory },
      { path: "attendance/:shiftId", Component: ShiftAttendance },
      // Staff management routes
      { path: "staff/list", Component: StaffList },
      { path: "staff/create", Component: CreateStaff },
      { path: "staff/update/:id", Component: UpdateStaff },
      { path: "staff/schedules", Component: StaffSchedules },
      { path: "*", Component: NotFound },
    ],
  },
  // ── Staff portal ───────────────────────────────────────────────────────────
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
  // ── Supplier portal ────────────────────────────────────────────────────────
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
