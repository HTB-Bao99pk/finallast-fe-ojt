import type { CreateAddCartRequest, UpdateCartItemRequest, CartResponse } from "../types/Cart";
import { CART_ADD_URL, CART_ITEM_DELETE_URL, CART_ITEM_URL, CART_URL } from "../constants/apiEndPoint";
import api from "../api/axios";


const CartService = {
    async addToCart(data: CreateAddCartRequest): Promise<{ message: string }> {
        const response = await api.post<{ message: string }>(CART_ADD_URL, data);
        return response.data;
    },

    async getCart(customerId: string): Promise<CartResponse> {
        const response = await api.get<CartResponse>(CART_URL, {
            params: { customerId },
        });
        return response.data;
    },

    async updateCartItem(data: UpdateCartItemRequest): Promise<{ message: string }> {
        const response = await api.put<{ message: string }>(CART_ITEM_URL, data);
        return response.data;
    },

    async removeCartItem(id: number): Promise<{ message: string }> {
        const response = await api.delete<{ message: string }>(`${CART_ITEM_DELETE_URL}/${id}`);
        return response.data;
    },
};

export default CartService;
