export interface postMomoIpnRequest {
    partnerCode: string;
    orderId: number;
    requestId: number;
    amount: number;
    orderInfo: string;
    orderType: string;
    transId: number;
    resultCode: number;
    message: string;
    payType: string;
}

export interface createMomoRequest {
    orderId: number;
    amount: number;
}


