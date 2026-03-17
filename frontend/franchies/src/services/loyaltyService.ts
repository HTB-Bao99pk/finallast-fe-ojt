import { apiUtils } from "../api/axios";
import {
  LOYALTY_TIER_URL,
  LOYALTY_TIER_UPDATE_URL,
  LOYALTY_TIER_DELETE_URL,
  LOYALTY_RULE_URL,
  LOYALTY_RULE_BY_EVENT_URL,
  LOYALTY_RULE_ALL_URL,
} from "../constants/apiEndPoint";
import type { AxiosResponse } from "axios";

// ============================================================
// TYPES
// ============================================================

export type TierName = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";

export interface LoyaltyTierResponse {
  id: number;
  franchiseId: number;
  name: TierName;
  totalEarnedPoint: number;
  benefits: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLoyaltyTierRequest {
  franchiseId: number;
  name: TierName;
  benefits: string;
}

export interface LoyaltyRuleResponse {
  id: number;
  franchiseId: number;
  name: string;
  eventType: string;
  pointMultiplier: number;
  fixedPoints: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoyaltyRuleRequest {
  name: string;
  eventType: string;
  pointMultiplier: number;
  fixedPoints: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}

// ============================================================
// SERVICE
// ============================================================

const loyaltyService = {
  // ==================== TIER ====================

  async createTier(
    data: CreateLoyaltyTierRequest
  ): Promise<AxiosResponse<LoyaltyTierResponse>> {
    return await apiUtils.post<LoyaltyTierResponse>(LOYALTY_TIER_URL, data);
  },

  async getAllTiers(): Promise<AxiosResponse<LoyaltyTierResponse[]>> {
    return await apiUtils.get<LoyaltyTierResponse[]>(LOYALTY_TIER_URL);
  },

  async updateTier(
    franchiseId: number,
    tierName: TierName,
    data: CreateLoyaltyTierRequest
  ): Promise<AxiosResponse<LoyaltyTierResponse>> {
    return await apiUtils.put<LoyaltyTierResponse>(
      LOYALTY_TIER_UPDATE_URL(franchiseId, tierName),
      data
    );
  },

  async deleteTier(
    franchiseId: number,
    tierName: TierName
  ): Promise<AxiosResponse<void>> {
    return await apiUtils.delete<void>(LOYALTY_TIER_DELETE_URL, {
      params: { franchiseId, tierName },
    });
  },

  // ==================== RULES ====================

  async createRule(
    franchiseId: number,
    data: LoyaltyRuleRequest
  ): Promise<AxiosResponse<LoyaltyRuleResponse>> {
    return await apiUtils.post<LoyaltyRuleResponse>(
      LOYALTY_RULE_URL(franchiseId),
      data
    );
  },

  /**
   * GET /api/v1/engagement/admin/loyalty/rules
   * Lấy TẤT CẢ rules của mọi franchise (không cần franchiseId)
   * ✅ Bỏ param franchiseId - RewardPage phải gọi getAllRules() không có arg
   */
  async getAllRules(): Promise<AxiosResponse<LoyaltyRuleResponse[]>> {
    return await apiUtils.get<LoyaltyRuleResponse[]>(LOYALTY_RULE_ALL_URL);
  },

  async getRulesByFranchise(
    franchiseId: number
  ): Promise<AxiosResponse<LoyaltyRuleResponse[]>> {
    return await apiUtils.get<LoyaltyRuleResponse[]>(
      LOYALTY_RULE_URL(franchiseId)
    );
  },

  async updateRule(
    franchiseId: number,
    eventType: string,
    data: LoyaltyRuleRequest
  ): Promise<AxiosResponse<LoyaltyRuleResponse>> {
    return await apiUtils.put<LoyaltyRuleResponse>(
      LOYALTY_RULE_BY_EVENT_URL(franchiseId, eventType),
      data
    );
  },

  async deleteRule(
    franchiseId: number,
    eventType: string
  ): Promise<AxiosResponse<void>> {
    return await apiUtils.delete<void>(
      LOYALTY_RULE_BY_EVENT_URL(franchiseId, eventType)
    );
  },
};

export default loyaltyService;