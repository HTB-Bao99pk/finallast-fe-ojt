import { apiUtils } from "../api/axios";
import {
  REDEMPTION_CONFIRM,
  REDEMPTION_CHECK_QR,
  REDEMPTION_GET_ALL,
  REDEMPTION_GET_ID,
  REDEMPTION_MY_HISTORY,
} from "../constants/apiEndPoint";

const toApiUrl = (url: string) => {
  if (!import.meta.env.DEV) {
    return url;
  }

  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
};

export const confirmRedeem = async (rewardId: number | string) => {
  const data = await apiUtils.post<any>(toApiUrl(REDEMPTION_CONFIRM(String(rewardId))));
  return data?.payload ?? data;
};

export const checkRedemption = async (code: string) => {
  const data = await apiUtils.get<any>(toApiUrl(REDEMPTION_CHECK_QR(code)));
  return data?.payload ?? data;
};

export const getAllRedemption = async () => {
  const data = await apiUtils.get<any>(toApiUrl(REDEMPTION_GET_ALL));
  return data?.payload ?? data;
};

export const getRedemptionById = async (id: string) => {
  const data = await apiUtils.get<any>(toApiUrl(REDEMPTION_GET_ID(id)));
  return data?.payload ?? data;
};

export const getMyRedemptionHistory = async () => {
  const data = await apiUtils.get<any>(toApiUrl(REDEMPTION_MY_HISTORY));
  return data?.payload ?? data;
};
