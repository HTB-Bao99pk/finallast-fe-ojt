import { createBrowserRouter } from "react-router";
import { GuestLayout } from "./components/layout/GuestLayout";
import { Layout } from "./components/layout/Layout";
import { CustomerLayout } from "./components/layout/CustomerLayout";
import { ManagerLayout } from "./components/layout/ManagerLayout";
import { StaffLayout } from "./components/layout/StaffLayout";
import { SupplierLayout } from "./components/layout/SupplierLayout";
import NotFound, { ErrorBoundary } from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import OrderCODPage from "./features/order/pages/OrderCODPage";
// Admin pages
import { Dashboard } from "./pages/admin/Dashboard";
import { OrderManagement } from "./pages/admin/OrderManagement";
import { Inventory } from "./pages/admin/Inventory";
import { FranchiseOperations } from "./pages/admin/FranchiseOperations";
import { CustomerLoyalty } from "./pages/admin/CustomerLoyalty";
import { ERPIntegration } from "./pages/admin/ERPIntegration";
import { Compliance } from "./pages/admin/Compliance";
// Settings moved to shared component (src/components/Settings)
import { FranchiseList } from "./pages/admin/FranchiseList";
import { FranchiseDetail } from "./pages/admin/FranchiseDetail";
import { ContractList } from "./pages/admin/ContractList";
import { ContractDetail } from "./pages/admin/ContractDetail";
import { OperationalConfig } from "./pages/admin/OperationalConfig";
import { WarehouseMapping } from "./pages/admin/WarehouseMapping";
import { SupplierMappingApproval } from "./pages/admin/SupplierMappingApproval";
// Admin — Supplier Management pages
import SupplierDashboard from "./pages/admin/supplier/SupplierDashboard";
import SupplierList from "./pages/admin/supplier/SupplierList";
import SupplierDetail from "./pages/admin/supplier/SupplierDetail";
import CreateSupplier from "./pages/admin/supplier/CreateSupplier";
import UpdateSupplier from "./pages/admin/supplier/UpdateSupplier";
import ViewApprovedSupplier from "./pages/admin/supplier/ViewApprovedSupplier";
import CompareSuppliers from "./pages/admin/supplier/CompareSuppliers";
import SupplierAuditLogs from "./pages/admin/supplier/SupplierAuditLogs";
import ProductManagement from "./pages/admin/supplier/ProductManagement";
import ProductDetail from "./pages/admin/supplier/ProductDetail";
import UpdateProduct from "./pages/admin/supplier/UpdateProduct";
// Manager pages
import { ManagerDashboard } from "./pages/manager/Dashboard";
import { StaffManagement } from "./pages/manager/StaffManagement";
import { DailyOperations } from "./pages/manager/DailyOperations";
import { SalesReport } from "./pages/manager/SalesReport";
import { StoreInventory } from "./pages/manager/StoreInventory";
import { Schedule } from "./pages/manager/Schedule";
import { FranchiseView } from "./pages/manager/FranchiseView";
import { FranchiseDetailView } from "./pages/manager/FranchiseDetailView";
import { FranchiseConfigPage } from "./pages/manager/FranchiseConfigPage";
import { OpeningHoursPage } from "./pages/manager/OpeningHoursPage";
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
            { path: "*", Component: NotFound },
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
            { path: "settings", Component: Settings },
            { path: "franchises", Component: FranchiseList },
            { path: "franchise-detail", Component: FranchiseDetail },
            { path: "contracts", Component: ContractList },
            { path: "contract-detail", Component: ContractDetail },
            { path: "op-config", Component: OperationalConfig },
            { path: "warehouse-mapping", Component: WarehouseMapping },
            { path: "supplier-approval", Component: SupplierMappingApproval },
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
    // ── Customer portal ───────────────────────────────────────────────────────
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
            { path: "profile", Component: Profile },
            { path: "settings", Component: Settings },
            { path: "*", Component: NotFound },
        ],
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
               { path: "orders", Component: OrderCODPage },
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
]);
