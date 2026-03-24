import { API_ENDPOINT } from "./api";

export const AUTH_URL = "/auth/";
export const USER_URL = "/users/";
export const EVENT_URL = "/events/";
export const CATEGORY_URL = "/categories";
export const PRODUCT_URL = "/products/";
export const POINTS_URL = "/points";

//Payment URl
export const CART_URL = "/api/products/cart";
export const CART_ADD_URL = "/api/products/cart/add";
export const CART_ITEM_URL = "/api/products/cart/item";
export const CART_ITEM_DELETE_URL = "/api/products/cart/item";

export const INVOICE_URL = "/api/invoices";
export const INVOICE_CREATE_URL = "/api/invoices/create";
export const INVOICE_CHECKOUT_URL = "/api/invoices";

export const PAYMENT_URL = "/api/payment";

export const MOMO_URL = "/api/momo";
export const MOMO_CREATE_URL = "/api/momo/create";
export const MOMO_RETURN_URL = "/api/momo/return";

export const NOTIFICATION_URL = "/api/notifications";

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
export const NOTIFICATION_LOGS_BY_EMAIL_URL =
  "/api/notification-service/logs/by-email";

// Engagement Service - Promotion APIs
export const PROMOTION_BASE_URL = `${API_ENDPOINT.ENGAGEMENT}/promotions`;
export const PROMOTION_ACTIVE_URL = `${PROMOTION_BASE_URL}/active`;
export const PROMOTION_GET_ALL = `${PROMOTION_BASE_URL}/get-all`;
export const PROMOTION_CREATE = `${API_ENDPOINT.ENGAGEMENT}/create`;
export const PROMOTION_BY_ID_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}`;
export const PROMOTION_UPDATE_STATUS_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}/status`;
export const PROMOTION_UPDATE_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}`;
export const PROMOTION_DELETE_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}`;
export const PROMOTION_BY_FRANCHISE_URL = (franchiseId: number) => `${PROMOTION_BASE_URL}/franchise/${franchiseId}`;
export const PROMOTION_BY_STATUS_URL = (status: string) => `${PROMOTION_BASE_URL}/status/${status}`;
export const PROMOTION_COUPONS_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}/coupons`;
export const PROMOTION_STATS_URL = (id: number) => `${PROMOTION_BASE_URL}/${id}/stats`;
export const PROMOTION_DASHBOARD_URL = `${PROMOTION_BASE_URL}/dashboard`;

// Coupon APIs
export const COUPON_BASE_URL = `${API_ENDPOINT.ENGAGEMENT}/coupons`;
export const COUPON_GET_ALL = `${COUPON_BASE_URL}/get-all`;
export const COUPON_CREATE = `${COUPON_BASE_URL}/create`;
export const COUPON_BY_ID_URL = (id: number) => `${COUPON_BASE_URL}/${id}`;
export const COUPON_GENERATE_URL = `${COUPON_BASE_URL}/generate`;
export const COUPON_VALIDATE_URL = (code: string) => `${COUPON_BASE_URL}/validate/${code}`;
export const COUPON_STATS_URL = (promotionId: number) => `${COUPON_BASE_URL}/stats/${promotionId}`;

// Loyalty APIs
export const LOYALTY_BASE_URL = `${API_ENDPOINT.ENGAGEMENT}/admin/loyalty`;
export const LOYALTY_TIERS_URL = `${LOYALTY_BASE_URL}/tiers`;

// Reward / Redemption APIs
export const REWARD_BASE_URL = `${API_ENDPOINT.ENGAGEMENT}/admin/rewards`;
export const REDEMPTION_BASE_URL = `${API_ENDPOINT.ENGAGEMENT}/redemption`;

// Tier endpoints
export const LOYALTY_TIER_URL = `${LOYALTY_BASE_URL}/tiers`;
export const LOYALTY_TIER_UPDATE_URL = (franchiseId: number, tierName: string) =>
  `${LOYALTY_BASE_URL}/${franchiseId}/${tierName}`;
export const LOYALTY_TIER_DELETE_URL = `${LOYALTY_BASE_URL}/tiers`;

// Rule endpoints
export const LOYALTY_RULE_ALL_URL = `${LOYALTY_BASE_URL}/rules`;
export const LOYALTY_RULE_URL = (franchiseId: number) =>
  `${LOYALTY_BASE_URL}/franchises/${franchiseId}/rules`;
export const LOYALTY_RULE_BY_EVENT_URL = (franchiseId: number, eventType: string) =>
  `${LOYALTY_BASE_URL}/franchises/${franchiseId}/rules/event/${eventType}`;

// Report endpoints
export const REPORT_ENDPOINTS = {
  REPORT: {
    BASE: `${API_ENDPOINT.REPORT}/reports`,
    REVENUE: "/revenue-report",
    EXPENSE: "/expense-report",
    INVENTORY: "/inventory-report",
    PRODUCT_PERFORMANCE: "/product-performance",
    PROFIT_LOSS: "/profit-loss",
    EXPORT: (id: string) => `/export/${id}`,
  },
};

// Redemption endpoints
export const REDEMPTION_CONFIRM = (rewardId: string) => `${REDEMPTION_BASE_URL}/confirm/${rewardId}`;
export const REDEMPTION_CHECK_QR = (code: string) => `${REDEMPTION_BASE_URL}/confirm/${code}`;
export const REDEMPTION_GET_ALL = `${REDEMPTION_BASE_URL}/get-all`;
export const REDEMPTION_GET_ID = (id: string) => `${REDEMPTION_BASE_URL}/${id}`;
export const REDEMPTION_MY_HISTORY = `${REDEMPTION_BASE_URL}/my-history`;

// Reward endpoints
export const REWARD_CREATE = REWARD_BASE_URL;
export const REWARD_UPDATE = (id: number | string) => `${REWARD_BASE_URL}/${id}`;
export const REWARD_DELETE = (id: number | string) => `${REWARD_BASE_URL}/${id}`;
export const REWARD_GET_BY_ID = (id: number | string) => `${REWARD_BASE_URL}/${id}`;
export const REWARD_GET_ALL = REWARD_BASE_URL;
export const REWARD_GET_ACTIVE = `${REWARD_BASE_URL}/active`;

// Franchise Service - Contract APIs
export const CONTRACT_BASE_URL = "/api/franchise-service/contracts";
export const CONTRACT_BY_ID_URL = (id: string) => `/api/franchise-service/contracts/${id}`;
export const CONTRACT_SEARCH_URL = "/api/franchise-service/contracts/search";
export const CONTRACT_ACTIVATE_URL = (id: string) => `/api/franchise-service/contracts/${id}/activate`;
export const CONTRACT_RENEW_URL = (id: string) => `/api/franchise-service/contracts/${id}/renew`;
export const CONTRACT_TERMINATE_URL = (id: string) => `/api/franchise-service/contracts/${id}/terminate`;

// Franchise Service - Franchise-Staff Mapping APIs
export const FRANCHISE_STAFF_ASSIGN_URL = "/api/franchise-service/franchise-staff/assign";
export const FRANCHISE_STAFF_BY_STAFF_URL = (staffId: string) => `/api/franchise-service/franchise-staff/staff/${staffId}/franchise`;
export const FRANCHISE_STAFF_BY_FRANCHISE_URL = (franchiseId: string) => `/api/franchise-service/franchise-staff/franchise/${franchiseId}`;
export const FRANCHISE_STAFF_REMOVE_URL = "/api/franchise-service/franchise-staff/remove";

// Auth Service - User Management APIs
export const CREATE_ACCOUNT_URL = "/api/auth-service/users/create-account";
export const CHANGE_ROLE_URL = (userId: string) => `/api/auth-service/users/${userId}/role`;
export const DEACTIVATE_USER_URL = (userId: string) =>
  `/api/auth-service/users/${userId}/deactivate`;
export const DELETE_USER_URL = (userId: string) => `/api/auth-service/users/${userId}`;
export const GET_CURRENT_USER_URL = "/api/auth-service/users/me";
