import api from "@/lib/axios"
import type { LoginRequest, RegisterRequest, AuthResponse } from "@/types/auth"
import type { User } from "@/types/user"

export interface ProfileUpdateRequest {
  fullName?: string
  email?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials)
    return data
  },

  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/register", userData)
    return data
  },

  getCurrentUser: async (): Promise<User> => {
    const { data } = await api.get<User>("/auth/me")
    return data
  },

  updateProfile: async (dto: ProfileUpdateRequest): Promise<User> => {
    const { data } = await api.put<User>("/auth/me", dto)
    return data
  },

  changePassword: async (dto: ChangePasswordRequest): Promise<void> => {
    await api.post("/auth/change-password", dto)
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post("/auth/forgot-password", { email })
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await api.post("/auth/reset-password", { token, newPassword })
  },
}
