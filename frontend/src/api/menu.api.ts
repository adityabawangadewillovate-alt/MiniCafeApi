import { apiClient } from "./axiosInstance";
import type {
  ApiResponse,
  MenuItemDto,
  UpsertMenuItemDto,
} from "../types/api.types";

export const menuApi = {
  getAll: async (params?: {
    category?: string;
    search?: string;
    availableOnly?: boolean;
  }) => {
    const { data } = await apiClient.get<ApiResponse<MenuItemDto[]>>(
      "/menu-items",
      { params }
    );
    return data.data;
  },

  create: async (payload: UpsertMenuItemDto) => {
    const { data } = await apiClient.post<ApiResponse<MenuItemDto>>(
      "/menu-items",
      payload
    );
    return data.data;
  },

  update: async (id: number, payload: UpsertMenuItemDto) => {
    const { data } = await apiClient.put<ApiResponse<MenuItemDto>>(
      `/menu-items/${id}`,
      payload
    );
    return data.data;
  },

  remove: async (id: number) => {
    await apiClient.delete(`/menu-items/${id}`);
  },
};
