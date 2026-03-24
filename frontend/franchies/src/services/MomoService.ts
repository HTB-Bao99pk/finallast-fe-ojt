import api from "../api/axios";
import { MOMO_CREATE_URL, MOMO_URL } from "../constants/apiEndPoints";
import type { ApiResponse } from "../types/ApiResponse";
import type { postMomoIpnRequest, createMomoRequest } from "../types/Momo";

const MomoService = {
    async createMomoIpn(params: postMomoIpnRequest): Promise<ApiResponse> {
        const response = await api.post(`${MOMO_URL}/ipn`, params);
        return response.data;
    },

    async createMomoPayment(params: createMomoRequest): Promise<ApiResponse> {
        const response = await api.post(MOMO_CREATE_URL, params);
        return response.data;
    }
    
}

export default MomoService;