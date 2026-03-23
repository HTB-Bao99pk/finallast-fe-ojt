import { apiUtils } from "../api/axios";
import {
  PROMOTION_GET_ALL,
  PROMOTION_CREATE,
  PROMOTION_ACTIVE_URL,
  PROMOTION_BY_ID_URL,
  PROMOTION_UPDATE_STATUS_URL,
  PROMOTION_UPDATE_URL,
  PROMOTION_DELETE_URL,
  PROMOTION_BY_FRANCHISE_URL,
  PROMOTION_BY_STATUS_URL,
  PROMOTION_COUPONS_URL,
  PROMOTION_STATS_URL,
  PROMOTION_DASHBOARD_URL,
} from "../constants/apiEndPoint";

export interface Promotion {
  id: number;
  franchiseId: number;
  name: string;
  description: string;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "EXPIRED";
  startDate: string;
  endDate: string;
  discountType?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePromotionRequest {
  franchiseId: number;
  name: string;
  description?: string;
  discountType?: string;
  startDate: string;
  endDate: string;
}

const unwrap = <T>(raw: any): T => {
  if (raw?.data !== undefined) return raw.data as T;
  if (raw?.payload !== undefined) return raw.payload as T;
  if (raw?.result !== undefined) return raw.result as T;
  if (raw?.content !== undefined) return raw.content as T;
  return raw as T;
};

const unwrapArray = <T>(raw: any): T[] => {
  const value = unwrap<unknown>(raw);
  return Array.isArray(value) ? (value as T[]) : [];
};

type PromotionStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "EXPIRED";

const promotionService = {
  async getAllPromotions(): Promise<Promotion[]> {
    const data = await apiUtils.get<any>(PROMOTION_GET_ALL);
    return unwrapArray<Promotion>(data);
  },

  async getActivePromotions(franchiseId?: number): Promise<Promotion[]> {
    const params = franchiseId ? { franchiseId } : undefined;
    const data = await apiUtils.get<any>(PROMOTION_ACTIVE_URL, params);
    return unwrapArray<Promotion>(data);
  },

  async getPromotionById(id: number): Promise<Promotion | null> {
    const data = await apiUtils.get<any>(PROMOTION_BY_ID_URL(id));
    const promotion = unwrap<Promotion | null>(data);
    return promotion ?? null;
  },

  async createPromotion(data: CreatePromotionRequest): Promise<Promotion | null> {
    const response = await apiUtils.post<any>(PROMOTION_CREATE, data);
    const created = unwrap<Promotion | null>(response);
    return created ?? null;
  },

  async updatePromotionStatus(
    id: number,
    status: PromotionStatus
  ): Promise<Promotion | null> {
    const response = await apiUtils.patch<any>(
      PROMOTION_UPDATE_STATUS_URL(id),
      null,
      { params: { status } }
    );
    const updated = unwrap<Promotion | null>(response);
    return updated ?? null;
  },

  async updatePromotion(
    id: number,
    data: CreatePromotionRequest
  ): Promise<Promotion | null> {
    const response = await apiUtils.put<any>(PROMOTION_UPDATE_URL(id), data);
    const updated = unwrap<Promotion | null>(response);
    return updated ?? null;
  },

  async deletePromotion(id: number): Promise<void> {
    await apiUtils.delete<void>(PROMOTION_DELETE_URL(id));
  },

  async getPromotionsByFranchise(franchiseId: number): Promise<Promotion[]> {
    const data = await apiUtils.get<any>(PROMOTION_BY_FRANCHISE_URL(franchiseId));
    return unwrapArray<Promotion>(data);
  },

  async getPromotionsByStatus(status: PromotionStatus): Promise<Promotion[]> {
    const data = await apiUtils.get<any>(PROMOTION_BY_STATUS_URL(status));
    return unwrapArray<Promotion>(data);
  },

  async getPromotionCoupons(id: number): Promise<any[]> {
    const data = await apiUtils.get<any>(PROMOTION_COUPONS_URL(id));
    return unwrapArray<any>(data);
  },

  async getPromotionStats(id: number): Promise<Record<string, any>> {
    const data = await apiUtils.get<any>(PROMOTION_STATS_URL(id));
    return unwrap<Record<string, any>>(data) ?? {};
  },

  async getPromotionDashboard(): Promise<Record<string, any>> {
    const data = await apiUtils.get<any>(PROMOTION_DASHBOARD_URL);
    return unwrap<Record<string, any>>(data) ?? {};
  },
};

export default promotionService;
