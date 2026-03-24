import api from "../api/axios";
import type { AxiosResponse } from "axios";
import type { ApiResponse } from "../types/ApiResponse";
import type {
  CancelOrderItemRequest,
  CancelOrderRequest,
  CreateOrderRequest,
  FlagOrderRequest,
  OrderDetail,
  OrderEstimateTimeResponse,
  OrderHistoryParams,
  OrderListParams,
  OrderStatusResponse,
  OrderSummary,
  PaginatedOrderResponse,
  PaymentCallbackRequest,
  ReassignOrderRequest,
  UpdateOrderStatusRequest,
  UpdateOrderRequest,
} from "../types/Order";
import {
  ORDER_BASE_URL,
  ORDER_BY_ID_URL,
  ORDER_CANCEL_URL,
  ORDER_ESTIMATE_TIME_URL,
  ORDER_FLAG_URL,
  ORDER_HISTORY_URL,
  ORDER_ITEM_CANCEL_URL,
  ORDER_LIVE_URL,
  ORDER_PAYMENT_CALLBACK_URL,
  ORDER_REASSIGN_URL,
  ORDER_STATUS_URL,
  ORDER_STAFF_CANCEL_URL,
  ORDER_LIST_URL,
} from "../constants/apiEndPoint";

const orderService = {
  async listOrders(
    params?: OrderListParams,
  ): Promise<AxiosResponse<ApiResponse<PaginatedOrderResponse<OrderSummary>>>> {
    return await api.get<ApiResponse<PaginatedOrderResponse<OrderSummary>>>(ORDER_LIST_URL, {
      params,
    });
  },

  async listOrderHistory(
    params?: OrderHistoryParams,
  ): Promise<AxiosResponse<ApiResponse<PaginatedOrderResponse<OrderSummary>>>> {
    return await api.get<ApiResponse<PaginatedOrderResponse<OrderSummary>>>(ORDER_HISTORY_URL, {
      params,
    });
  },

  async listLiveOrders(): Promise<AxiosResponse<ApiResponse<OrderSummary[]>>> {
    return await api.get<ApiResponse<OrderSummary[]>>(ORDER_LIVE_URL);
  },

  async getOrderById(id: string): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.get<ApiResponse<OrderDetail>>(ORDER_BY_ID_URL(id));
  },

  async getOrderStatus(id: string): Promise<AxiosResponse<ApiResponse<OrderStatusResponse>>> {
    return await api.get<ApiResponse<OrderStatusResponse>>(ORDER_STATUS_URL(id));
  },

  async updateOrderStatus(
    id: string,
    data: UpdateOrderStatusRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderStatusResponse>>> {
    return await api.put<ApiResponse<OrderStatusResponse>>(ORDER_STATUS_URL(id), data);
  },

  async createOrder(
    data: CreateOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.post<ApiResponse<OrderDetail>>(ORDER_BASE_URL, data);
  },

  async reassignOrder(
    id: string,
    data: ReassignOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.put<ApiResponse<OrderDetail>>(ORDER_REASSIGN_URL(id), data);
  },

  async cancelOrder(
    id: string,
    data?: CancelOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.put<ApiResponse<OrderDetail>>(ORDER_CANCEL_URL(id), data ?? {});
  },

  async staffCancelOrder(
    id: string,
    data?: CancelOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.put<ApiResponse<OrderDetail>>(ORDER_STAFF_CANCEL_URL(id), data ?? {});
  },

  async cancelOrderItem(
    orderId: string,
    itemId: string,
    data?: CancelOrderItemRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.put<ApiResponse<OrderDetail>>(ORDER_ITEM_CANCEL_URL(orderId, itemId), data ?? {});
  },

  async updateOrder(
    id: string,
    data: UpdateOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.put<ApiResponse<OrderDetail>>(ORDER_BY_ID_URL(id), data);
  },

  async flagOrder(
    id: string,
    data: FlagOrderRequest,
  ): Promise<AxiosResponse<ApiResponse<OrderDetail>>> {
    return await api.post<ApiResponse<OrderDetail>>(ORDER_FLAG_URL(id), data);
  },

  async paymentCallback(
    id: string,
    data: PaymentCallbackRequest,
  ): Promise<AxiosResponse<ApiResponse<unknown>>> {
    return await api.post<ApiResponse<unknown>>(ORDER_PAYMENT_CALLBACK_URL(id), data);
  },

  async getEstimateTime(
    id: string,
  ): Promise<AxiosResponse<ApiResponse<OrderEstimateTimeResponse>>> {
    return await api.get<ApiResponse<OrderEstimateTimeResponse>>(ORDER_ESTIMATE_TIME_URL(id));
  },
};

export default orderService;
