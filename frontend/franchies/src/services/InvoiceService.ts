import api from "../api/axios";
import { INVOICE_CREATE_URL, INVOICE_URL } from "../constants/apiEndPoint";
import type { ApiResponse } from "../types/ApiResponse";
import type {
  postPointRequest,
  postCheckoutRequest,
  postCreateInvoiceRequest,
  InvoiceDetail
} from "../types/Invoice";

const invoiceService = {

  async getInvoice(invoiceId: number): Promise<InvoiceDetail> {
    const response = await api.get(`${INVOICE_URL}/${invoiceId}`);
    return response.data;
  },

  async postPoint(params: postPointRequest): Promise<ApiResponse> {
    const response = await api.post(
      `${INVOICE_URL}/${params.invoiceId}/points`,
      null,
      {
        params: { points: params.points } // ⚠️ sửa lại key
      }
    );
    return response.data;
  },

  async postCoupon(invoiceId: number, code: string): Promise<ApiResponse> {
    const response = await api.post(
      `${INVOICE_URL}/${invoiceId}/coupon`,
      { code } // ✅ backend tự xử lý discount
    );
    return response.data;
  },

  async postCheckout(params: postCheckoutRequest): Promise<ApiResponse> {
    const response = await api.post(
      `${INVOICE_URL}/${params.invoiceId}/checkout`,
      undefined,
      { skipAuth: true, skipAuthRedirect: true }
    );
    return response.data;
  },

  async postCreateInvoice(params: postCreateInvoiceRequest): Promise<ApiResponse> {
    const response = await api.post(
      `${INVOICE_CREATE_URL}/${params.customerId ?? "guest"}`,
      undefined,
      { skipAuth: true, skipAuthRedirect: true }
    );
    return response.data;
  }
};

export default invoiceService;
