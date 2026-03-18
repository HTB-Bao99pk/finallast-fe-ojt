export interface postPointRequest {
    invoiceId: number;
    points: number;
}

export interface postCouponRequest {
    invoiceId: number;
    couponId: number;
    discountPercent: number;
}

export interface postCheckoutRequest {
    invoiceId: number;
}

export interface postCreateInvoiceRequest {
    customerId: number;
}

export interface InvoiceItemDetail {
    id: number;
    name: string;           
    description: string;
    price: number;          
    quantity: number;
    image: string;          
}

export interface InvoiceDetail {
    id: number;
    items: InvoiceItemDetail[];
    subtotal: number;           
    discountAmount: number;     
    loyaltyDiscount: number;    
    tax: number;                
    totalAmount: number;        
    availablePoints: number;    
    appliedCouponCode?: string; 
}
