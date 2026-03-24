import api from "../api/axios";
import { PAYMENT_URL } from "../constants/apiEndPoints";

const PaymentService = {
 async postPayment(
    params:{ invoiceId: number }
 ): Promise<string> {
    // Validate invoiceId
    if (!params.invoiceId || typeof params.invoiceId !== 'number' || isNaN(params.invoiceId) || params.invoiceId <= 0) {
      throw new Error(`Invalid invoiceId: ${params.invoiceId}`);
    }
    const response = await api.post<string>(`${PAYMENT_URL}/${params.invoiceId}`);
    return response.data;
 }
};

export default PaymentService;

