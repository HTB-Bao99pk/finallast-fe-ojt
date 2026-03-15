import { createBrowserRouter } from "react-router"
import { GuestLayout } from "./components/layout/GuestLayout"
import { Layout } from "./components/layout/Layout"
import { CustomerLayout } from "./components/layout/CustomerLayout"
import { ManagerLayout } from "./components/layout/ManagerLayout"
import NotFound, { ErrorBoundary } from "./pages/NotFound"
import { Login } from "./pages/auth/Login"

// Admin pages
import { Dashboard } from "./pages/admin/Dashboard"
import { OrderManagement } from "./pages/admin/OrderManagement"
import { Inventory } from "./pages/admin/Inventory"
import { FranchiseOperations } from "./pages/admin/FranchiseOperations"
import { CustomerLoyalty } from "./pages/admin/CustomerLoyalty"
import { ERPIntegration } from "./pages/admin/ERPIntegration"
import { Compliance } from "./pages/admin/Compliance"
// Settings moved to shared component (src/components/Settings)
import { FranchiseList } from "./pages/admin/FranchiseList"
import { FranchiseDetail } from "./pages/admin/FranchiseDetail"
import { ContractList } from "./pages/admin/ContractList"
import { ContractDetail } from "./pages/admin/ContractDetail"
import { OperationalConfig } from "./pages/admin/OperationalConfig"
import { WarehouseMapping } from "./pages/admin/WarehouseMapping"
import { SupplierMappingApproval } from "./pages/admin/SupplierMappingApproval"

// Manager pages
import { ManagerDashboard } from "./pages/manager/Dashboard"
import { StaffManagement } from "./pages/manager/StaffManagement"
import { DailyOperations } from "./pages/manager/DailyOperations"
import { SalesReport } from "./pages/manager/SalesReport"
import { StoreInventory } from "./pages/manager/StoreInventory"
import { Schedule } from "./pages/manager/Schedule"
import { FranchiseView } from "./pages/manager/FranchiseView"
import { FranchiseDetailView } from "./pages/manager/FranchiseDetailView"
import { FranchiseConfigPage } from "./pages/manager/FranchiseConfigPage"
import { OpeningHoursPage } from "./pages/manager/OpeningHoursPage"
import { SupplierRequestPage } from "./pages/manager/SupplierRequestPage"

// Shared components
import { Profile } from "./components/Profile"
import { Settings } from "./components/Settings"

// Customer pages
import CustomerHomePage from "./pages/customer/HomePage"
import MyOrdersPage from "./pages/customer/MyOrdersPage"
import TrackDeliveryPage from "./pages/customer/TrackDeliveryPage"
import NearbyStoresPage from "./pages/customer/NearbyStoresPage"
import RewardsPage from "./pages/customer/RewardsPage"
import MembershipPage from "./pages/customer/MembershipPage"

// Guest pages
import GuestPage from "./pages/guest/GuestPage"
import AboutPage from "./pages/guest/AboutPage"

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

  // ── Admin portal ──────────────────────────────────────────────────────────
  {
    path: "/admin",
    Component: Layout,
    ErrorBoundary,
    children: [
      { index: true, Component: Dashboard },
      { path: "profile",              Component: Profile },
      { path: "settings",             Component: Settings },
      { path: "orders",               Component: OrderManagement },
      { path: "inventory",            Component: Inventory },
      { path: "franchise",            Component: FranchiseOperations },
      { path: "loyalty",              Component: CustomerLoyalty },
      { path: "erp",                  Component: ERPIntegration },
      { path: "compliance",           Component: Compliance },
      { path: "settings",             Component: Settings },
      { path: "franchises",           Component: FranchiseList },
      { path: "franchise-detail",     Component: FranchiseDetail },
      { path: "contracts",            Component: ContractList },
      { path: "contract-detail",      Component: ContractDetail },
      { path: "op-config",            Component: OperationalConfig },
      { path: "warehouse-mapping",    Component: WarehouseMapping },
      { path: "supplier-approval",    Component: SupplierMappingApproval },
      { path: "*", Component: NotFound },
    ],
  },

  // ── Customer portal ───────────────────────────────────────────────────────
  {
    path: "/customer",
    Component: CustomerLayout,
    ErrorBoundary,
    children: [
      { index: true,           Component: CustomerHomePage },
      { path: "orders",        Component: MyOrdersPage },
      { path: "tracking",      Component: TrackDeliveryPage },
      { path: "stores",        Component: NearbyStoresPage },
      { path: "rewards",       Component: RewardsPage },
      { path: "membership",    Component: MembershipPage },
      { path: "profile",       Component: Profile },
      { path: "settings",      Component: Settings },
      { path: "*",             Component: NotFound },
    ],
  },

  // ── Manager portal ────────────────────────────────────────────────────────
  {
    path: "/manager",
    Component: ManagerLayout,
    ErrorBoundary,
    children: [
      { index: true,                    Component: ManagerDashboard },
      { path: "staff",                  Component: StaffManagement },
      { path: "operations",             Component: DailyOperations },
      { path: "sales",                  Component: SalesReport },
      { path: "inventory",              Component: StoreInventory },
      { path: "schedule",               Component: Schedule },
      { path: "profile",                Component: Profile },
      { path: "settings",               Component: Settings },
      { path: "franchises",             Component: FranchiseView },
      { path: "franchise-detail",       Component: FranchiseDetailView },
      { path: "franchise-config",       Component: FranchiseConfigPage },
      { path: "opening-hours",          Component: OpeningHoursPage },
      { path: "supplier-request",       Component: SupplierRequestPage },
      { path: "*",                      Component: NotFound },
    ],
  },
])
