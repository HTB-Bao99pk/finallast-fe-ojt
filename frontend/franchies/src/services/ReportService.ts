import type { ApiResponse } from "../types/ApiResponse";
import { REPORT_ENDPOINTS } from "../constants/apiEndPoints";
import api from "../api/axios";

const reportService = {
  generateRevenueReport: async (payload: any) => {
    const res = await api.post(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.REVENUE}`,
      payload,
    );
    return res.data as ApiResponse<any>;
  },

  generateExpenseReport: async (payload: any) => {
    const res = await api.post(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.EXPENSE}`,
      payload,
    );
    return res.data as ApiResponse<any>;
  },

  generateInventoryReport: async (payload: any) => {
    const res = await api.post(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.INVENTORY}`,
      payload,
    );
    return res.data as ApiResponse<any>;
  },

  generateProductPerformance: async (payload: any) => {
    const res = await api.post(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.PRODUCT_PERFORMANCE}`,
      payload,
    );
    return res.data as ApiResponse<any>;
  },

  generateProfitLoss: async (payload: any) => {
    const res = await api.post(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.PROFIT_LOSS}`,
      payload,
    );
    return res.data as ApiResponse<any>;
  },

  exportReport: async (id: string, reportType: string) => {
    const res = await api.get(
      `${REPORT_ENDPOINTS.REPORT.BASE}${REPORT_ENDPOINTS.REPORT.EXPORT(id)}`,
      {
        params: { reportType },
        responseType: "arraybuffer",
      },
    );
    return res;
  },
};

export default reportService;
