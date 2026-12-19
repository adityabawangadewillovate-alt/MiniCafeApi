import { apiClient } from "./axiosInstance";
import type { ApiResponse, AuthResponseDto } from "../types/api.types";

export const authApi = {
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<ApiResponse<AuthResponseDto>>(
      "/auth/login",
      payload
    );
    return data.data;
  },

  register: async (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    const { data } = await apiClient.post<ApiResponse<AuthResponseDto>>(
      "/auth/register",
      payload
    );
    return data.data;
  },
};
