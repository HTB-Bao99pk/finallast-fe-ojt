export interface Reward {
  id: number;
  name: string;
  description: string;
  pointsCost: number;
  category: string;
  imageUrl: string;
  inStock: boolean;
  featured?: boolean;
  franchiseId?: number;
  requiredPoints?: number;
  active?: boolean;
}

export const RewardCategory = {
  ALL: 'All Rewards',
  FOOD_DRINK: 'Food & Drink',
  RETAIL: 'Retail Items',
  EXPERIENCES: 'Experiences',
  GIFT_CARDS: 'Gift Cards'
} as const;

export type RewardCategoryType = typeof RewardCategory[keyof typeof RewardCategory];

export interface CustomerLoyalty {
  pointsAvailable: number;
  currentTier: string;
  pointsToNextReward: number;
}

export interface PointRange {
  label: string;
  min: number;
  max?: number;
}

export interface TierInfoDTO {
  tierId: number;
  tierName: string;
  minPoints: number;
  benefits: string;
}

export interface PointsBalanceResponse {
  customerId: number;
  franchiseId: number;
  currentPoints: number;
  totalEarnedPoints: number;
  tier: TierInfoDTO;
  status: string;
}

export interface PointsBalanceRequest {
  customerId: number;
  franchiseId: number;
}
