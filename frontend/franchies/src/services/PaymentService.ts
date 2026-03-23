import api from "../api/axios";
import { PAYMENT_URL } from "../constants/apiEndPoint";

const PaymentService = {
 async postPayment(
    params:{ invoiceId: number }
 ): Promise<string> {
    const response = await api.post<string>(`${PAYMENT_URL}/${params.invoiceId}`, undefined, {
      skipAuth: true,
      skipAuthRedirect: true,
    });
    return response.data;
 }
};

export default PaymentService;

