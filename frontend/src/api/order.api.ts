import { apiClient } from "./axiosInstance";
import type {
  ApiResponse,
  CreateOrderDto,
  OrderDto,
  OrderStatus,
} from "../types/api.types";

export const orderApi = {
  getAll: async (status?: string) => {
    const { data } = await apiClient.get<ApiResponse<OrderDto[]>>("/orders", {
      params: status ? { status } : undefined,
    });
    return data.data;
  },

  create: async (payload: CreateOrderDto) => {
    const { data } = await apiClient.post<ApiResponse<OrderDto>>(
      "/orders",
      payload
    );
    return data.data;
  },

  updateStatus: async (id: number, status: OrderStatus) => {
    const { data } = await apiClient.patch<ApiResponse<OrderDto>>(
      `/orders/${id}/status`,
      { status }
    );
    return data.data;
  },
};
