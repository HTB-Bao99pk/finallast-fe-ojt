export interface PromotionOption {
  id: number;
  name: string;
  franchiseId: string;
}

export interface TierOption {
  id: number;
  name: string;
  franchiseId: string;
}

export interface CouponResponse {
  id: number;
  promotionId: number | null;
  code: string;
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number;
  userLimit: number;
  usedCount: number;
  minTier: { id: number; name: string } | null;
  isPublic: boolean;
  expiredAt?: string | null;
}
