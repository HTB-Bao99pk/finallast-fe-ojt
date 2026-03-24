// ============================================================
// Franchise Service - Contract APIs
// ============================================================
export const FRANCHISE_CONTRACT_BASE_URL = "/api/franchise-service/contracts";
export const FRANCHISE_CONTRACT_BY_ID_URL = (id: string) =>
  `/api/franchise-service/contracts/${id}`;
export const FRANCHISE_CONTRACT_SEARCH_URL =
  "/api/franchise-service/contracts/search";
export const FRANCHISE_CONTRACT_ACTIVATE_URL = (id: string) =>
  `/api/franchise-service/contracts/${id}/activate`;
export const FRANCHISE_CONTRACT_RENEW_URL = (id: string) =>
  `/api/franchise-service/contracts/${id}/renew`;
export const FRANCHISE_CONTRACT_TERMINATE_URL = (id: string) =>
  `/api/franchise-service/contracts/${id}/terminate`;

// ============================================================
// Franchise Service APIs
// ============================================================
export const FRANCHISE_STAFF_BY_FRANCHISE_URL = (franchiseId: string) =>
  `/api/franchise-service/franchise-staff/franchise/${franchiseId}`;

export const FRANCHISE_STAFF_REMOVE_URL =
  "/api/franchise-service/franchise-staff/remove";

// ============================================================
// Product Service - Order APIs
// ============================================================
export const ORDER_BASE_URL = "/api/products/orders";
export const ORDER_LIST_URL = "/api/products/orders/list";
export const ORDER_HISTORY_URL = "/api/products/orders/history";
export const ORDER_LIVE_URL = "/api/products/orders/live";

export const ORDER_BY_ID_URL = (id: string) =>
  `/api/products/orders/${id}`;

export const ORDER_STATUS_URL = (id: string) =>
  `/api/products/orders/${id}/status`;

export const ORDER_REASSIGN_URL = (id: string) =>
  `/api/products/orders/${id}/reassign`;

export const ORDER_ITEM_CANCEL_URL = (orderId: string, itemId: string) =>
  `/api/products/orders/${orderId}/items/${itemId}/cancel`;

export const ORDER_STAFF_CANCEL_URL = (id: string) =>
  `/api/products/orders/${id}/staff-cancel`;

export const ORDER_CANCEL_URL = (id: string) =>
  `/api/products/orders/${id}/cancel`;

export const ORDER_FLAG_URL = (id: string) =>
  `/api/products/orders/${id}/flag`;

export const ORDER_PAYMENT_CALLBACK_URL = (id: string) =>
  `/api/products/orders/${id}/payment-callback`;

export const ORDER_ESTIMATE_TIME_URL = (id: string) =>
  `/api/products/orders/${id}/estimate-time`;

// ============================================================
// Auth Service - Admin Customer Management APIs
// ============================================================
export const ADMIN_CUSTOMER_ALL_PROFILE_URL =
  "/api/auth-service/admin/customers/all-profile";

export const ADMIN_CUSTOMER_PROFILE_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/profile`;

export const ADMIN_CUSTOMER_SEARCH_URL =
  "/api/auth-service/admin/customers/search";

export const ADMIN_CUSTOMER_ACTIVITY_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/activity`;

export const ADMIN_CUSTOMER_AUDIT_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/audit`;

export const ADMIN_CUSTOMER_LOCK_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/profile/lock`;

export const ADMIN_CUSTOMER_UNLOCK_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/profile/unlock`;

export const ADMIN_CUSTOMER_STATUS_URL = (userId: string) =>
  `/api/auth-service/admin/customers/${userId}/profile/status`;

// ============================================================
// Auth Service - User Management APIs
// ============================================================
export const CREATE_ACCOUNT_URL =
  "/api/auth-service/users/create-account";

export const CHANGE_ROLE_URL = (userId: string) =>
  `/api/auth-service/users/${userId}/role`;

export const DEACTIVATE_USER_URL = (userId: string) =>
  `/api/auth-service/users/${userId}/deactivate`;

export const DELETE_USER_URL = (userId: string) =>
  `/api/auth-service/users/${userId}`;

export const GET_CURRENT_USER_URL =
  "/api/auth-service/users/me";

// ============================================================
// Supplier Service APIs
// ============================================================

// 🔹 Legacy (giữ lại)
export const SUPPLIER_URL = "/suppliers";
export const SUPPLIER_PRODUCT_URL = "/suppliers/products";

// 🔹 Gateway / Production
export const SUPPLIER_SERVICE_BASE =
  "/api/supplier-service";

export const SUPPLIER_SERVICE_URL =
  "/api/supplier-service/suppliers";

export const SUPPLIER_SERVICE_PRODUCT_URL =
  "/api/supplier-service/suppliers/products";

// ============================================================
// Contract Service APIs (bổ sung thêm - KHÔNG mất)
// ============================================================
export const CONTRACT_BASE_URL = "/api/contracts";

export const CONTRACT_BY_ID_URL = (id: string) =>
  `/api/contracts/${id}`;

export const CONTRACT_SEARCH_URL =
  "/api/contracts/search";

export const CONTRACT_ACTIVATE_URL = (id: string) =>
  `/api/contracts/${id}/activate`;

export const CONTRACT_RENEW_URL = (id: string) =>
  `/api/contracts/${id}/renew`;

export const CONTRACT_TERMINATE_URL = (id: string) =>
  `/api/contracts/${id}/terminate`;


  // ============================================================
    // Notification Service APIs
    // ============================================================
    export const NOTIFICATION_BASE_URL = "/api/notification-service";

    // Templates
    export const NOTIFICATION_TEMPLATES_URL =
        "/api/notification-service/templates";
    export const NOTIFICATION_TEMPLATE_BY_ID_URL = (id: number) =>
        `/api/notification-service/templates/${id}`;

    // Logs
    export const NOTIFICATION_LOGS_URL =
        "/api/notification-service/logs";
    export const NOTIFICATION_LOGS_STATS_URL =
        "/api/notification-service/logs/statistics";
    export const NOTIFICATION_LOGS_BY_STATUS_URL =
        "/api/notification-service/logs/by-status";
    export const NOTIFICATION_LOGS_BY_TYPE_URL =
        "/api/notification-service/logs/by-type";

// ============================================================
// Invoice / Payment APIs
// ============================================================
export const INVOICE_URL = "/api/invoice";
export const INVOICE_CREATE_URL = "/api/invoice/create";
export const PAYMENT_URL = "/api/payment";

