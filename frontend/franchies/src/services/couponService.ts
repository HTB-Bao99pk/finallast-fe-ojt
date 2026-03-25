import type {PromotionOption,
    TierOption,
    CouponResponse,
    ApplyCouponRequest,
    ApplyCouponResponse,
    CouponQrResponse
} from "../types/coupon";
import { DiscountType } from "../types/coupon";

import {
  COUPON_ACTIVE_URL,
  COUPON_BY_ID_URL,
  LOYALTY_TIERS_URL,
  COUPON_CREATE,
  COUPON_GET_ALL,
  PROMOTION_GET_ALL,
  COUPON_APPLY,
  COUPON_QR_URL,
  COUPON_MY_APPLIED
} from '../constants/apiEndPoints';
import api from "../api/axios";
import type { ApiResponse } from "../types/ApiResponse";

const toNumber = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const normalizeDiscountType = (value: unknown): DiscountType => {
  const str = String(value ?? "").toUpperCase();
  if (str === "PERCENT" || str === "PERCENTAGE") return DiscountType.PERCENT;
  if (str === "FIXED_AMOUNT" || str === "FIXED") return DiscountType.FIXED_AMOUNT;
  if (str === "POINT_DISCOUNT" || str === "POINT") return DiscountType.POINT_DISCOUNT;
  return DiscountType.PERCENT; // default
};

const normalizeCoupon = (item: any): CouponResponse => {
  const minTierRaw = item?.minTier ?? item?.min_tier ?? null;
  const minTier = minTierRaw
    ? {
        id: toNumber(minTierRaw.id, 0),
        name: String(minTierRaw.name ?? ""),
      }
    : null;

  return {
    id: toNumber(item?.id, 0),
    promotionId: item?.promotionId ?? item?.promotion_id ?? null,
    code: String(item?.code ?? ""),
    discountType: normalizeDiscountType(item?.discountType ?? item?.discount_type),
    discountValue: toNumber(item?.discountValue ?? item?.discount_value, 0),
    minOrderValue: toNumber(item?.minOrderValue ?? item?.min_order_value, 0),
    maxDiscount:
      item?.maxDiscount === null || item?.max_discount === null
        ? null
        : toNumber(item?.maxDiscount ?? item?.max_discount, 0),
    usageLimit: toNumber(item?.usageLimit ?? item?.usage_limit, 0),
    userLimit: toNumber(item?.userLimit ?? item?.user_limit, 0),
    usedCount: toNumber(item?.usedCount ?? item?.used_count, 0),
    minTier,
    isPublic: Boolean(item?.isPublic ?? item?.is_public),
    startAt:
      item?.startAt ??
      item?.start_at ??
      null,
    expiredAt:
      item?.expiredAt ??
      item?.expiryAt ??
      item?.expiresAt ??
      item?.expired_at ??
      null,
  };
};

const normalizeCouponList = (payload: unknown): CouponResponse[] => {
  if (!Array.isArray(payload)) return [];
  return payload.map((item) => normalizeCoupon(item));
};

const getCoupons = async () => {
  const res = await api.get<ApiResponse<CouponResponse[]>>(COUPON_GET_ALL);
  return normalizeCouponList(res.data?.payload);
};

const getActiveCouponsForCustomer = async () => {
  const res = await api.get<ApiResponse<CouponResponse[]>>(COUPON_ACTIVE_URL);
  const body = res.data as any;
  if (Array.isArray(body?.payload)) return normalizeCouponList(body.payload);
  if (Array.isArray(body?.data)) return normalizeCouponList(body.data);
  if (Array.isArray(body)) return normalizeCouponList(body);
  return [];
};

const getPromotions = async () => {
  const res = await api.get<PromotionOption[]>(PROMOTION_GET_ALL);
  return res.data;
};

const getTiers = async () => {
  const res = await api.get<TierOption[]>(LOYALTY_TIERS_URL);
  return res.data;
};

const createCoupon = async (payload: any) => {
  const res = await api.post<ApiResponse<CouponResponse>>(COUPON_CREATE, payload);
  return normalizeCoupon(res.data?.payload);
};

const updateCoupon = async (id: number, payload: any) => {
  const res = await api.put<ApiResponse<CouponResponse>>(COUPON_BY_ID_URL(id), payload);
  if (!res.data || !res.data.payload) {
    throw new Error(res.data?.message || "Update failed");
  }

  return normalizeCoupon(res.data.payload);
};

const deleteCoupon = async (id: number) => {
  await api.delete(COUPON_BY_ID_URL(id));
};

const applyCoupon = async (payload: ApplyCouponRequest): Promise<ApplyCouponResponse> => {
  const res = await api.post<ApiResponse<ApplyCouponResponse>>(COUPON_APPLY, payload);
  return res.data?.payload || res.data as any;
};

const generateQrForCoupon = async (code: string): Promise<CouponQrResponse> => {
  const res = await api.get<ApiResponse<CouponQrResponse>>(COUPON_QR_URL(code));
  return res.data?.payload || res.data as any;
};

const getMyAppliedCoupons = async (customerId: string): Promise<ApplyCouponResponse[]> => {
  const res = await api.get<ApiResponse<ApplyCouponResponse[]>>(COUPON_MY_APPLIED(customerId));
  const payload = res.data?.payload || res.data;
  return Array.isArray(payload) ? payload : [];
};

// export dạng object
const couponService = {
  getCoupons,
  getActiveCouponsForCustomer,
  getPromotions,
  getTiers,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
  generateQrForCoupon,
  getMyAppliedCoupons,
};

export default couponService;
