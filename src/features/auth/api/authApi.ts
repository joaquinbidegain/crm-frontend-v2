import api from "@/lib/axios"
import type { LoginRequest, RegisterRequest, AuthResponse } from "@/types/auth"
import type { User } from "@/types/user"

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
}
