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

// Product Order APIs
export const ORDER_BASE_URL = "/api/products/orders";
export const ORDER_LIST_URL = "/api/products/orders/list";
export const ORDER_HISTORY_URL = "/api/products/orders/history";
export const ORDER_LIVE_URL = "/api/products/orders/live";
export const ORDER_BY_ID_URL = (id: string) => `/api/products/orders/${id}`;
export const ORDER_STATUS_URL = (id: string) => `/api/products/orders/${id}/status`;
export const ORDER_REASSIGN_URL = (id: string) => `/api/products/orders/${id}/reassign`;
export const ORDER_ITEM_CANCEL_URL = (orderId: string, itemId: string) => `/api/products/orders/${orderId}/items/${itemId}/cancel`;
export const ORDER_STAFF_CANCEL_URL = (id: string) => `/api/products/orders/${id}/staff-cancel`;
export const ORDER_CANCEL_URL = (id: string) => `/api/products/orders/${id}/cancel`;
export const ORDER_FLAG_URL = (id: string) => `/api/products/orders/${id}/flag`;
export const ORDER_PAYMENT_CALLBACK_URL = (id: string) => `/api/products/orders/${id}/payment-callback`;
export const ORDER_ESTIMATE_TIME_URL = (id: string) => `/api/products/orders/${id}/estimate-time`;
