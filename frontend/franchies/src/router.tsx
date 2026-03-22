import { createBrowserRouter } from "react-router-dom";
import { GuestLayout } from "./components/layout/GuestLayout";
import { Layout } from "./components/layout/Layout";
import { CustomerLayout } from "./components/layout/CustomerLayout";
import { ManagerLayout } from "./components/layout/ManagerLayout";
import { StaffLayout } from "./components/layout/StaffLayout";
import { SupplierLayout } from "./components/layout/SupplierLayout";
import NotFound, { ErrorBoundary } from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import { ResetPassword } from "./pages/auth/ResetPassword";
import { Register } from "./pages/auth/Register";
// Admin pages
import { Dashboard } from "./pages/admin/Dashboard";
import { OrderManagement } from "./pages/admin/OrderManagement";
import { Inventory } from "./pages/admin/Inventory";
import { FranchiseOperations } from "./features/franchise/pages/admin/FranchiseOperationsPage";
import { CustomerLoyalty } from "./pages/admin/CustomerLoyalty";
import { ERPIntegration } from "./pages/admin/ERPIntegration";
import { Compliance } from "./pages/admin/Compliance";
import AdminCustomerListPage from "./pages/admin/customer/AdminCustomerListPage";
import AdminCustomerDetailPage from "./pages/admin/customer/AdminCustomerDetailPage";
import { Notification } from "./pages/admin/Notification";
// Settings moved to shared component (src/components/Settings)
import { FranchiseList } from "./features/franchise/pages/admin/FranchiseListPage";
import { FranchiseDetail } from "./features/franchise/pages/admin/FranchiseDetailPage";
import { FranchiseStaffPage } from "./features/franchise/pages/admin/FranchiseStaffPage";
import { ContractList } from "./pages/admin/contract/ContractList";
import { ContractDetail } from "./pages/admin/contract/ContractDetail";
import { OperationalConfig } from "./pages/admin/OperationalConfig";
import { WarehouseMapping } from "./pages/admin/WarehouseMapping";
import { SupplierMappingApproval } from "./pages/admin/SupplierMappingApproval";
// Admin — Supplier Management pages (temporarily disabled - files not found)
// import SupplierDashboard from "./pages/admin/supplier/SupplierDashboard";
// import SupplierList from "./pages/admin/supplier/SupplierList";
// import SupplierDetail from "./pages/admin/supplier/SupplierDetail";
// import CreateSupplier from "./pages/admin/supplier/CreateSupplier";
// import UpdateSupplier from "./pages/admin/supplier/UpdateSupplier";
// import ViewApprovedSupplier from "./pages/admin/supplier/ViewApprovedSupplier";
// import CompareSuppliers from "./pages/admin/supplier/CompareSuppliers";
// import SupplierAuditLogs from "./pages/admin/supplier/SupplierAuditLogs";
// import ProductManagement from "./pages/admin/supplier/ProductManagement";
// import ProductDetail from "./pages/admin/supplier/ProductDetail";
// import UpdateProduct from "./pages/admin/supplier/UpdateProduct";
// Manager pages
import { ManagerDashboard } from "./pages/manager/Dashboard";
import { StaffManagement } from "./pages/manager/StaffManagement";
import { DailyOperations } from "./pages/manager/DailyOperations";
import { SalesReport } from "./pages/manager/SalesReport";
import { StoreInventory } from "./pages/manager/StoreInventory";
import { Schedule } from "./pages/manager/Schedule";
import { FranchiseView } from "./features/franchise/pages/manager/FranchiseViewPage";
import { FranchiseDetailView } from "./features/franchise/pages/manager/FranchiseDetailViewPage";
import { FranchiseConfigPage } from "./features/franchise/pages/manager/FranchiseConfigPage";
import { ManagerFranchiseStaffPage } from "./features/franchise/pages/manager/ManagerFranchiseStaffPage";
import { OpeningHoursPage } from "./pages/manager/franchise/OpeningHoursPage";
import { SupplierRequestPage } from "./pages/manager/SupplierRequestPage";
// Manager — Shift pages
import ShiftDashboard from "./pages/manager/shift/ShiftDashboard";
import ShiftList from "./pages/manager/shift/ShiftList";
import CreateShift from "./pages/manager/shift/CreateShift";
import UpdateShift from "./pages/manager/shift/UpdateShift";
import AssignStaff from "./pages/manager/shift/AssignStaff";
// Manager — Attendance pages
import Attendance from "./pages/manager/attendance/Attendance";
import AttendanceReport from "./pages/manager/attendance/AttendanceReport";
import ShiftAttendance from "./pages/manager/attendance/ShiftAttendance";
import StaffAttendanceHistory from "./pages/manager/attendance/StaffAttendanceHistory";
// Manager — Staff pages
import StaffList from "./pages/manager/staff/StaffList";
import CreateStaff from "./pages/manager/staff/CreateStaff";
import UpdateStaff from "./pages/manager/staff/UpdateStaff";
import StaffSchedules from "./pages/manager/staff/StaffSchedules";
// Staff portal pages
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffScheduleView from "./pages/staff/StaffScheduleView";
import StaffAttendanceView from "./pages/staff/StaffAttendanceView";
import StaffReportView from "./pages/staff/StaffReportView";
// Supplier portal pages
import SupplierProductManagement from "./pages/supplier/ProductManagement";
import SupplierProductDetail from "./pages/supplier/ProductDetail";
import SupplierUpdateProduct from "./pages/supplier/UpdateProduct";
import SupplierCompareSuppliers from "./pages/supplier/CompareSuppliers";
// Admin — Product Management
import ProductManagementPage from "./features/product/pages/ProductManagementPage";
import CreateProductPage from "./features/product/pages/CreateProductPage";
// Shared components
import { Profile } from "./components/Profile";
import { Settings } from "./components/Settings";
// Customer pages
import CustomerHomePage from "./pages/customer/HomePage";
import MyOrdersPage from "./pages/customer/MyOrdersPage";
import TrackDeliveryPage from "./pages/customer/TrackDeliveryPage";
import NearbyStoresPage from "./pages/customer/NearbyStoresPage";
import RewardsPage from "./pages/customer/RewardsPage";
import MembershipPage from "./pages/customer/MembershipPage";
import CustomerPortalPage from "./pages/customer/CustomerPortalPage";
// Guest pages
import GuestPage from "./pages/guest/GuestPage";
import AboutPage from "./pages/guest/AboutPage";
export const router = createBrowserRouter([
    // ── Public guest routes ───────────────────────────────────────────────────
    {
        path: "/",
        Component: GuestLayout,
        ErrorBoundary,
        children: [
            { index: true, Component: GuestPage },
            { path: "about", Component: AboutPage },
            { path: "register", Component: Register },
        ],
    },
    // ── Auth ──────────────────────────────────────────────────────────────────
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
    // ── Admin portal ──────────────────────────────────────────────────────────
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
            { path: "customers", Component: AdminCustomerListPage },
            { path: "customers/:id", Component: AdminCustomerDetailPage },
            { path: "notification", Component: Notification },
            { path: "settings", Component: Settings },
            { path: "franchises", Component: FranchiseList },
            { path: "franchise-detail", Component: FranchiseDetail },
            { path: "franchise-staff/:id", Component: FranchiseStaffPage },
            { path: "contracts", Component: ContractList },
            { path: "contract-detail", Component: ContractDetail },
            { path: "op-config", Component: OperationalConfig },
            { path: "warehouse-mapping", Component: WarehouseMapping },
            { path: "supplier-approval", Component: SupplierMappingApproval },
            { path: "products", Component: ProductManagementPage },
            { path: "products/create", Component: CreateProductPage },
            // Supplier Management routes (disabled - imports not found)
            // { path: "suppliers", Component: SupplierList },
            // { path: "suppliers/dashboard", Component: SupplierDashboard },
            // { path: "suppliers/create", Component: CreateSupplier },
            // { path: "suppliers/approved", Component: ViewApprovedSupplier },
            // { path: "suppliers/:id", Component: SupplierDetail },
            // { path: "suppliers/update/:id", Component: UpdateSupplier },
            // { path: "suppliers/:id/audit", Component: SupplierAuditLogs },
            // { path: "suppliers/compare/:productId", Component: CompareSuppliers },
            { path: "*", Component: NotFound },
        ],
    },
    // ── Customer portal ───────────────────────────────────────────────────────
    {
        path: "/customer",
        Component: CustomerLayout,
        ErrorBoundary,
        children: [
            { index: true, Component: CustomerHomePage },
            { path: "portal", Component: CustomerPortalPage },
            { path: "orders", Component: MyOrdersPage },
            { path: "tracking", Component: TrackDeliveryPage },
            { path: "stores", Component: NearbyStoresPage },
            { path: "rewards", Component: RewardsPage },
            { path: "membership", Component: MembershipPage },
            { path: "profile", Component: Profile },
            { path: "settings", Component: Settings },
            { path: "*", Component: NotFound },
        ],
    },
    // ── Franchise Staff Pages (Top-level as fallback) ────────────────────────
    {
        path: "/franchise-staff-admin/:id",
        Component: FranchiseStaffPage,
        ErrorBoundary,
    },
    {
        path: "/franchise-staff-manager/:id",
        Component: ManagerFranchiseStaffPage,
        ErrorBoundary,
    },
    // ── Manager portal ────────────────────────────────────────────────────────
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
    // ── Staff portal ──────────────────────────────────────────────────────────
    {
        path: "/staff",
        Component: StaffLayout,
        ErrorBoundary,
        children: [
            { index: true, Component: StaffDashboard },
            { path: "schedule", Component: StaffScheduleView },
            { path: "attendance", Component: StaffAttendanceView },
            { path: "report", Component: StaffReportView },
            { path: "profile", Component: Profile },
            { path: "settings", Component: Settings },
            { path: "*", Component: NotFound },
        ],
    },
    // ── Supplier portal ───────────────────────────────────────────────────────
    {
        path: "/supplier",
        Component: SupplierLayout,
        ErrorBoundary,
        children: [
            { index: true, Component: SupplierProductManagement },
            { path: "products", Component: SupplierProductManagement },
            { path: "products/:id", Component: SupplierProductDetail },
            { path: "products/update/:id", Component: SupplierUpdateProduct },
            { path: "compare/:productId", Component: SupplierCompareSuppliers },
            { path: "profile", Component: Profile },
            { path: "settings", Component: Settings },
            { path: "*", Component: NotFound },
        ],
    },
    // ── 404 Catch-all (must be last) ──────────────────────────────────────────
    {
        path: "*",
        Component: NotFound,
        ErrorBoundary,
    },
]);

