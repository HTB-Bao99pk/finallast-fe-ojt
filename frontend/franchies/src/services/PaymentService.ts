import api from "../api/axios";
import { PAYMENT_URL } from "../constants/apiEndPoints";

const PaymentService = {
  async postPayment(params: { invoiceId: string | number }): Promise<string> {
    const invoiceId = String(params.invoiceId ?? '').trim();
    if (!invoiceId) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }

    const response = await api.post<string>(
      `${PAYMENT_URL}/${encodeURIComponent(invoiceId)}`,
    );
    return response.data;
  },
};

export default PaymentService;

