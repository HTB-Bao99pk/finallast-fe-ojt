import api from "../api/axios";
import { INVOICE_CREATE_URL, INVOICE_URL } from "../constants/apiEndPoints";
import type { ApiResponse } from "../types/ApiResponse";
import type {
  postPointRequest,
  postCheckoutRequest,
  postCreateInvoiceRequest,
  InvoiceDetail
} from "../types/Invoice";

const invoiceService = {

  async getInvoice(invoiceId: number): Promise<InvoiceDetail> {
    // Validate invoiceId
    if (!invoiceId || typeof invoiceId !== 'number' || isNaN(invoiceId) || invoiceId <= 0) {
      throw new Error(`Invalid invoiceId: ${invoiceId}`);
    }
    const response = await api.get(`${INVOICE_URL}/${invoiceId}`);
    return response.data;
  },

  async postPoint(params: postPointRequest): Promise<ApiResponse> {
    // Validate invoiceId
    if (!params.invoiceId || typeof params.invoiceId !== 'number' || isNaN(params.invoiceId) || params.invoiceId <= 0) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }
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
    // Validate invoiceId
    if (!invoiceId || typeof invoiceId !== 'number' || isNaN(invoiceId) || invoiceId <= 0) {
      throw new Error(`Invalid invoiceId: ${invoiceId}`);
    }
    if (!code || typeof code !== 'string' || !code.trim()) {
      throw new Error('Invalid coupon code');
    }
    const response = await api.post(
      `${INVOICE_URL}/${invoiceId}/coupon`,
      { code } // ✅ backend tự xử lý discount
    );
    return response.data;
  },

  async postCheckout(params: postCheckoutRequest): Promise<ApiResponse> {
    // Validate invoiceId
    if (!params.invoiceId || typeof params.invoiceId !== 'number' || isNaN(params.invoiceId) || params.invoiceId <= 0) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }
    const response = await api.post(
      `${INVOICE_URL}/${params.invoiceId}/checkout`
    );
    return response.data;
  },

  async postCreateInvoice(params: postCreateInvoiceRequest): Promise<ApiResponse> {
    // Validate customerId
    if (!params.customerId) {
      throw new Error('customerId is required');
    }

    // Prepare request body - always send with body for guest checkout
    const body: any = {};

    if (params.items && params.items.length > 0) {
      body.items = params.items;
    }

    // If guest, also include customerId in body
    if (params.customerId === "guest") {
      body.customerId = params.customerId;
    }

    const endpoint = `${INVOICE_CREATE_URL}/${params.customerId}`;
    console.log('📤 POST', endpoint, 'Body:', body);

    const response = await api.post(endpoint, body);
    console.log('✅ Response:', response.data);
    return response.data;
  }
};

export default invoiceService;