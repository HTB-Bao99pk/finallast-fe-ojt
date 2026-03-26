import api from "../api/axios";
import { INVOICE_CREATE_URL, INVOICE_URL } from "../constants/apiEndPoints";
import type {
  postPointRequest,
  postCouponRequest,
  postCheckoutRequest,
  postCreateInvoiceRequest,
  Invoice,
  InvoiceResponse,
} from "../types/Invoice";

const invoiceService = {

  async getInvoice(invoiceId: string): Promise<Invoice> {
    if (!invoiceId || typeof invoiceId !== 'string' || !invoiceId.trim()) {
      throw new Error(`Invalid invoiceId: ${invoiceId}`);
    }
    const response = await api.get(`${INVOICE_URL}/${invoiceId}`);
    return response.data;
  },

  async applyPoints(params: postPointRequest): Promise<Invoice> {
    if (!params.invoiceId || typeof params.invoiceId !== 'string' || !params.invoiceId.trim()) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }
    if (typeof params.points !== 'number' || params.points <= 0) {
      throw new Error('Points must be a positive number');
    }

    const response = await api.post(
      `${INVOICE_URL}/${params.invoiceId}/points`,
      null,
      {
        params: { points: params.points }
      }
    );
    return response.data;
  },

  async applyCoupon(params: postCouponRequest): Promise<Invoice> {
    if (!params.invoiceId || typeof params.invoiceId !== 'string' || !params.invoiceId.trim()) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }
    if (!params.couponCode || typeof params.couponCode !== 'string' || !params.couponCode.trim()) {
      throw new Error('Invalid coupon code');
    }
    if (typeof params.discountPercent !== 'number' || params.discountPercent < 0 || params.discountPercent > 1) {
      throw new Error('Discount percent must be between 0 and 1');
    }

    const response = await api.post(
      `${INVOICE_URL}/${params.invoiceId}/coupon`,
      null,
      {
        params: {
          couponCode: params.couponCode,
          discountPercent: params.discountPercent
        }
      }
    );
    return response.data;
  },

  async checkout(params: postCheckoutRequest): Promise<InvoiceResponse> {
    if (!params.invoiceId || typeof params.invoiceId !== 'string' || !params.invoiceId.trim()) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }

    const response = await api.post(`${INVOICE_URL}/${params.invoiceId}/checkout`);
    return response.data;
  },

  async createInvoice(params: postCreateInvoiceRequest): Promise<Invoice> {
    if (!params.customerId || typeof params.customerId !== 'string' || !params.customerId.trim()) {
      throw new Error('customerId is required');
    }

    // Default: create invoice from server-side cart
    const response = await api.post(`${INVOICE_CREATE_URL}/${params.customerId}`);
    return response.data;
  },

  async createBuyNowInvoice(customerId: string, buyNowItem: any): Promise<Invoice> {
    if (!customerId || typeof customerId !== 'string' || !customerId.trim()) {
      throw new Error('customerId is required');
    }
    if (!buyNowItem) {
      throw new Error('buyNowItem is required');
    }

    const url = `${INVOICE_CREATE_URL}/${customerId}`;

    // Try multiple request shapes to match backend DTO expectations
    const variantId = buyNowItem.variantId || buyNowItem.productVariantId;
    const productId = buyNowItem.productId;
    const quantity = buyNowItem.quantity ?? buyNowItem.qty;

    const itemA = { productId, variantId, quantity };
    const itemB = { productId, productVariantId: variantId, quantity };
    const itemC = { variantId, quantity };
    const itemD = { productVariantId: variantId, quantity };

    const bodies: any[] = [
      { items: [itemA] },
      { items: [itemB] },
      { items: [itemC] },
      { items: [itemD] },
      { invoiceItems: [itemA] },
      { invoiceItems: [itemB] },
      { cartItems: [itemA] },
      { cartItems: [itemB] },
      { item: itemA },
      { item: itemB },
      itemA,
      itemB,
    ];

    const isDev = typeof process !== 'undefined' && process?.env?.NODE_ENV === 'development';

    let lastError: any;
    for (const body of bodies) {
      try {
        if (isDev) {
          console.log('[InvoiceService] createBuyNowInvoice trying body:', body);
        }
        const res = await api.post(url, body, {
          headers: { 'Content-Type': 'application/json' },
        });
        if (isDev) {
          console.log('[InvoiceService] createBuyNowInvoice success');
        }
        return res.data;
      } catch (e: any) {
        lastError = e;
        if (isDev) {
          console.log('[InvoiceService] createBuyNowInvoice failed:', {
            status: e?.response?.status,
            data: e?.response?.data,
          });
        }
        // Only continue trying on 400/415; otherwise throw
        const status = e?.response?.status;
        if (status !== 400 && status !== 415) {
          throw e;
        }
      }
    }

    throw lastError;
  },

  async getAllInvoices(): Promise<Invoice[]> {
    const response = await api.get(INVOICE_URL);
    return response.data;
  }
};

export default invoiceService;