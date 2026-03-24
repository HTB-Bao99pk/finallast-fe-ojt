import type { CreateAddCartRequest, UpdateCartItemRequest } from "../types/Cart";
import { CART_ADD_URL, CART_ITEM_DELETE_URL, CART_ITEM_URL, CART_URL } from "../constants/apiEndPoint";
import api from "../api/axios";


const CartService = {
    async addToCart(data: CreateAddCartRequest): Promise<unknown> {
        const response = await api.post(CART_ADD_URL, data, {
            headers: {
                "X-Skip-Auth": "true",
            },
        });
        return response.data;
    },

    async getCart(customerId: number): Promise<unknown> {
        const response = await api.get(CART_URL, {
            params: { customerId },
            headers: {
                "X-Skip-Auth": "true",
            },
        });
        return response.data;
    },

    async updateCartItem(data: UpdateCartItemRequest): Promise<unknown> {
        const response = await api.put(CART_ITEM_URL, data, {
            headers: {
                "X-Skip-Auth": "true",
            },
        });
        return response.data;
    },

    async removeCartItem(id: number): Promise<unknown> {
        const response = await api.delete(`${CART_ITEM_DELETE_URL}/${id}`, {
            headers: {
                "X-Skip-Auth": "true",
            },
        });
        return response.data;
    },
};

export default CartService;
