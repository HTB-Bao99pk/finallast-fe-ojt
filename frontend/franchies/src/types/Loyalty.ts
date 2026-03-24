export type TierName = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";

export type EventType =
  | "ORDER"
  | "REVIEW"
  | "REFERRAL"
  | "REDEMPTION"
  | "BIRTHDAY"
  | "HOLIDAY"
  | "SPECIAL";

export interface LoyaltyTierResponse {
  id: number;
  franchiseId: string;
  name: TierName;
  totalEarnedPoint: number;
  minPoints: number;
  tierMultiplier: number;
  benefits: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLoyaltyTierRequest {
  franchiseId: string;
  name: TierName;
  tierMultiplier: number;
  benefits: string;
}

export interface LoyaltyRuleResponse {
  id: number;
  franchiseId: string;
  name: string;
  eventType: EventType;
  pointMultiplier: number;
  fixedPoints: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  expiryDays?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoyaltyRuleRequest {
  name: string;
  eventType: EventType;
  pointMultiplier: number;
  fixedPoints: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  expiryDays?: number;
}