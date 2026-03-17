import type { CreateAddCartRequest } from "../types/Cart";
import { CART_ADD_URL } from "../constants/apiEndPoint";
import api from "../api/axios";


const CartService = {
    async addToCart(data: CreateAddCartRequest): Promise<string> {
        const response = await api.post<string>(CART_ADD_URL, data);
        return response.data;
    },

    
};

export default CartService;
