/**
 * Promotion entity từ backend
 */
export interface Promotion {
  id: number;
  franchiseId: string;
  name: string;
  description: string;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "EXPIRED";
  startDate: string;
  endDate: string;
  discountType?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Request để tạo promotion mới
 */
export interface CreatePromotionRequest {
  franchiseId: string;
  name: string;
  description?: string;
  discountType?: string;
  startDate: string;
  endDate: string;
}