import type { CreateAddCartRequest, UpdateCartItemRequest, CartResponse } from "../types/Cart";
import api from "../api/axios";

// Cart API - Using localhost:8180
const CART_BASE_URL = "http://localhost:8180";
const CART_URL = `${CART_BASE_URL}/api/products/cart`;
const CART_ADD_URL = `${CART_BASE_URL}/api/products/cart/add`;
const CART_ITEM_URL = `${CART_BASE_URL}/api/products/cart/item`;
const CART_ITEM_DELETE_URL = `${CART_BASE_URL}/api/products/cart/item`;

const CartService = {
    async addToCart(data: CreateAddCartRequest): Promise<{ message: string }> {
        console.log('🔍 CartService.addToCart called with:', data);
        console.log('🔍 Request payload:', JSON.stringify(data, null, 2));
        console.log('🔍 API Endpoint:', CART_ADD_URL);

        // Validate data before sending
        if (!data.customerId || !data.productId || !data.variantId || !data.quantity) {
            const error = new Error('Missing required fields in cart request');
            console.error('❌ Validation failed:', {
                customerId: !!data.customerId,
                productId: !!data.productId,
                variantId: !!data.variantId,
                quantity: !!data.quantity
            });
            throw error;
        }

        try {
            console.log('🔄 Calling server API:', CART_ADD_URL);
            console.log('🔄 Full URL:', import.meta.env.DEV ? `/api${CART_ADD_URL}` : CART_ADD_URL);

            const response = await api.post<{ message: string }>(CART_ADD_URL, data);
            console.log('✅ Server API success:', response.data);
            return response.data;
        } catch (serverError: any) {
            console.error('❌ Server API failed:', {
                status: serverError?.response?.status,
                statusText: serverError?.response?.statusText,
                data: serverError?.response?.data,
                message: serverError?.message,
                url: serverError?.config?.url,
                method: serverError?.config?.method,
                requestData: serverError?.config?.data
            });
            throw serverError;
        }
    },

    async getCart(customerId: string): Promise<CartResponse> {
        console.log('🔍 CartService.getCart called with customerId:', customerId);

        try {
            const response = await api.get<CartResponse>(CART_URL, {
                params: { customerId },
            });
            console.log('✅ Server getCart success:', response.data);
            console.log('📦 Cart items count:', response.data.items?.length || 0);
            return response.data;
        } catch (serverError) {
            console.error('❌ Server getCart failed:', {
                status: serverError.response?.status,
                data: serverError.response?.data,
                message: serverError.message
            });
            throw serverError;
        }
    },

    async updateCartItem(data: UpdateCartItemRequest): Promise<{ message: string }> {
        try {
            const response = await api.put<{ message: string }>(CART_ITEM_URL, data);
            console.log('✅ Server updateCartItem success');
            return response.data;
        } catch (serverError) {
            console.error('❌ Server updateCartItem failed:', {
                status: serverError.response?.status,
                data: serverError.response?.data,
                message: serverError.message
            });
            throw serverError;
        }
    },

    async removeCartItem(id: number): Promise<{ message: string }> {
        try {
            const response = await api.delete<{ message: string }>(`${CART_ITEM_DELETE_URL}/${id}`);
            console.log('✅ Server removeCartItem success');
            return response.data;
        } catch (serverError) {
            console.error('❌ Server removeCartItem failed:', {
                status: serverError.response?.status,
                data: serverError.response?.data,
                message: serverError.message
            });
            throw serverError;
        }
    },
};

export default CartService;
