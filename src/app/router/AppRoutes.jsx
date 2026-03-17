import { createBrowserRouter } from "react-router";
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
import { ForgotPassword } from "../../pages/auth/ForgotPassword";
// Guest pages
import GuestPage from "../../pages/guest/GuestPage";
import AboutPage from "../../pages/guest/AboutPage";
// Admin — generic pages
import { Dashboard } from "../../pages/admin/Dashboard";
import { OrderManagement } from "../../pages/admin/OrderManagement";
import { Inventory } from "../../pages/admin/Inventory";
import { FranchiseOperations } from "../../pages/admin/FranchiseOperations";
import { CustomerLoyalty } from "../../pages/admin/CustomerLoyalty";
import { ERPIntegration } from "../../pages/admin/ERPIntegration";
import { Compliance } from "../../pages/admin/Compliance";
// Admin — User Management pages
import UserListPage from "../../pages/admin/UserListPage.jsx";
import CreateUserPage from "../../pages/admin/CreateUserPage.jsx";
import UserDetailPage from "../../pages/admin/UserDetailPage.jsx";
import RoleManagementPage from "../../pages/admin/RoleManagementPage.jsx";
import PermissionManagementPage from "../../pages/admin/PermissionManagementPage.jsx";
import { FranchiseList } from "../../pages/admin/FranchiseList";
import { FranchiseDetail } from "../../pages/admin/FranchiseDetail";
import { ContractList } from "../../pages/admin/ContractList";
import { ContractDetail } from "../../pages/admin/ContractDetail";
import { OperationalConfig } from "../../pages/admin/OperationalConfig";
import { WarehouseMapping } from "../../pages/admin/WarehouseMapping";
import { SupplierMappingApproval } from "../../pages/admin/SupplierMappingApproval";
// Admin — Supplier feature pages
import SupplierDashboard from "../../features/supplier/pages/SupplierDashboardPage";
import SupplierList from "../../features/supplier/pages/SupplierListPage";
import SupplierDetail from "../../features/supplier/pages/SupplierDetailPage";
import CreateSupplier from "../../features/supplier/pages/CreateSupplierPage";
import UpdateSupplier from "../../features/supplier/pages/UpdateSupplierPage";
import ViewApprovedSupplier from "../../features/supplier/pages/ViewApprovedSupplierPage";
import CompareSuppliers from "../../features/supplier/pages/CompareSuppliersPage";
import SupplierAuditLogs from "../../features/supplier/pages/SupplierAuditLogsPage";
// Admin/Supplier — Product feature pages
import ProductManagement from "../../features/product/pages/ProductManagementPage";
import ProductDetail from "../../features/product/pages/ProductDetailPage";
import UpdateProduct from "../../features/product/pages/UpdateProductPage";
// Manager — generic pages
import { ManagerDashboard } from "../../pages/manager/Dashboard";
import { StaffManagement } from "../../pages/manager/StaffManagement";
import { DailyOperations } from "../../pages/manager/DailyOperations";
import { SalesReport } from "../../pages/manager/SalesReport";
import { StoreInventory } from "../../pages/manager/StoreInventory";
import { Schedule } from "../../pages/manager/Schedule";
import { FranchiseView } from "../../pages/manager/FranchiseView";
import { FranchiseDetailView } from "../../pages/manager/FranchiseDetailView";
import { FranchiseConfigPage } from "../../pages/manager/FranchiseConfigPage";
import { OpeningHoursPage } from "../../pages/manager/OpeningHoursPage";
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
// Customer pages
import CustomerHomePage from "../../pages/customer/HomePage";
import MyOrdersPage from "../../pages/customer/MyOrdersPage";
import TrackDeliveryPage from "../../pages/customer/TrackDeliveryPage";
import CustomerPortalPage from "../../pages/customer/CustomerPortalPage";
// Supplier portal pages
import SupplierPortalDashboard from "../../pages/supplier/Dashboard";
// Staff — Order feature pages
import OrderCODPage from "../../features/order/pages/OrderCODPage";
import NearbyStoresPage from "../../pages/customer/NearbyStoresPage";
import RewardsPage from "../../pages/customer/RewardsPage";
import MembershipPage from "../../pages/customer/MembershipPage";

export const router = createBrowserRouter([
  // ── Public guest routes ────────────────────────────────────────────────────
  {
    path: "/",
    Component: GuestLayout,
    ErrorBoundary,
    children: [
      { index: true, Component: GuestPage },
      { path: "about", Component: AboutPage },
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
      { path: "inventory", Component: Inventory },
      { path: "franchise", Component: FranchiseOperations },
      { path: "loyalty", Component: CustomerLoyalty },
      { path: "erp", Component: ERPIntegration },
      { path: "compliance", Component: Compliance },
      { path: "franchises", Component: FranchiseList },
      { path: "franchise-detail", Component: FranchiseDetail },
      { path: "contracts", Component: ContractList },
      { path: "contract-detail", Component: ContractDetail },
      { path: "op-config", Component: OperationalConfig },
      { path: "warehouse-mapping", Component: WarehouseMapping },
      { path: "supplier-approval", Component: SupplierMappingApproval },
      // User Management routes
      { path: "users", Component: UserListPage },
      { path: "users/create", Component: CreateUserPage },
      { path: "users/:id", Component: UserDetailPage },
      { path: "roles", Component: RoleManagementPage },
      { path: "permissions", Component: PermissionManagementPage },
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
      { path: "products/:id", Component: ProductDetail },
      { path: "products/update/:id", Component: UpdateProduct },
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
      { path: "tracking", Component: TrackDeliveryPage },
      { path: "stores", Component: NearbyStoresPage },
      { path: "rewards", Component: RewardsPage },
      { path: "membership", Component: MembershipPage },
      { path: "portal", Component: CustomerPortalPage },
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
      { path: "staff", Component: StaffManagement },
      { path: "operations", Component: DailyOperations },
      { path: "sales", Component: SalesReport },
      { path: "inventory", Component: StoreInventory },
      { path: "schedule", Component: Schedule },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "franchises", Component: FranchiseView },
      { path: "franchise-detail", Component: FranchiseDetailView },
      { path: "franchise-config", Component: FranchiseConfigPage },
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
      { path: "report", Component: StaffReportView },      { path: "orders", Component: OrderCODPage },      { path: "profile", Component: Profile },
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
      { path: "dashboard", Component: SupplierPortalDashboard },
      { path: "products/:id", Component: ProductDetail },
      { path: "products/update/:id", Component: UpdateProduct },
      { path: "compare/:productId", Component: CompareSuppliers },
      { path: "profile", Component: Profile },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
]);
