export const AUTH_URL = "/auth/";
export const USER_URL = "/users/";
export const EVENT_URL = "/events/";
export const CATEGORY_URL = "/categories";
export const PRODUCT_URL = "/products/";
export const POINTS_URL = "/points";

//Payment URl
export const CART_URL = "/api/cart";
export const CART_ADD_URL = "/api/cart/add";
export const CART_ITEM_URL = "/api/cart/item";
export const CART_ITEM_DELETE_URL = "/api/cart/item";

export const INVOICE_URL = "/api/invoices";
export const INVOICE_CREATE_URL = "/api/invoices/create";
export const INVOICE_CHECKOUT_URL = "/api/invoices";

export const PAYMENT_URL = "/payment";

export const MOMO_URL = "/api/momo";
export const MOMO_CREATE_URL = "/api/momo/create";
export const MOMO_RETURN_URL = "/api/momo/return";

export const NOTIFICATION_URL = "/api/notifications";

// Engagement Service - Promotion APIs
export const PROMOTION_BASE_URL = "/api/v1/engagement/promotions";
export const PROMOTION_ACTIVE_URL = "/api/v1/engagement/promotions/active";
export const PROMOTION_BY_ID_URL = (id: number) => `/api/v1/engagement/promotions/${id}`;
export const PROMOTION_UPDATE_STATUS_URL = (id: number) => `/api/v1/engagement/promotions/${id}/status`;
export const PROMOTION_UPDATE_URL = (id: number) => `/api/v1/engagement/promotions/${id}`;
export const PROMOTION_DELETE_URL = (id: number) => `/api/v1/engagement/promotions/${id}`;
export const PROMOTION_BY_FRANCHISE_URL = (franchiseId: number) => `/api/v1/engagement/promotions/franchise/${franchiseId}`;
export const PROMOTION_BY_STATUS_URL = (status: string) => `/api/v1/engagement/promotions/status/${status}`;
export const PROMOTION_COUPONS_URL = (id: number) => `/api/v1/engagement/promotions/${id}/coupons`;
export const PROMOTION_STATS_URL = (id: number) => `/api/v1/engagement/promotions/${id}/stats`;
export const PROMOTION_DASHBOARD_URL = "/api/v1/engagement/promotions/dashboard";

// Coupon APIs
export const COUPON_BASE_URL = "/api/v1/api/engagement/coupons";
export const COUPON_BY_ID_URL = (id: number) => `/api/v1/api/engagement/coupons/${id}`;
export const COUPON_GENERATE_URL = "/api/v1/api/engagement/coupons/generate";
export const COUPON_VALIDATE_URL = (code: string) => `/api/v1/api/engagement/coupons/validate/${code}`;
export const COUPON_STATS_URL = (promotionId: number) => `/api/v1/api/engagement/coupons/stats/${promotionId}`;

// Loyalty APIs
export const LOYALTY_BASE_URL = "/api/v1/api/engagement/admin/loyalty";
export const LOYALTY_TIERS_URL = "/api/v1/api/engagement/admin/loyalty/tiers";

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

// ============================================================
// Auth Service - Admin Customer Management APIs
// ============================================================
export const ADMIN_CUSTOMER_ALL_PROFILE_URL = "/api/auth-service/admin/customers/all-profile";
export const ADMIN_CUSTOMER_PROFILE_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/profile`;
export const ADMIN_CUSTOMER_SEARCH_URL = "/api/auth-service/admin/customers/search";
export const ADMIN_CUSTOMER_ACTIVITY_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/activity`;
export const ADMIN_CUSTOMER_AUDIT_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/audit`;
export const ADMIN_CUSTOMER_LOCK_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/profile/lock`;
export const ADMIN_CUSTOMER_UNLOCK_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/profile/unlock`;
export const ADMIN_CUSTOMER_STATUS_URL = (userId: string) => `/api/auth-service/admin/customers/${userId}/profile/status`;

// ============================================================
// Auth Service - User Management APIs (NEW)
// ============================================================
export const CREATE_ACCOUNT_URL = "/api/auth-service/users/create-account";
export const CHANGE_ROLE_URL = (userId: string) => `/api/auth-service/users/${userId}/role`;
export const DEACTIVATE_USER_URL = (userId: string) => `/api/auth-service/users/${userId}/deactivate`;
export const DELETE_USER_URL = (userId: string) => `/api/auth-service/users/${userId}`;
export const GET_CURRENT_USER_URL = "/api/auth-service/users/me";
// Supplier APIs
export const SUPPLIER_URL = "/suppliers";
export const SUPPLIER_PRODUCT_URL = "/suppliers/products";
