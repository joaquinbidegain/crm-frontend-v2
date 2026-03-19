import api from "@/lib/axios"
import type { UserResponse, UserRequest } from "@/types/user"
import type { PageResponse } from "@/types/api"

export interface UsersFilters {
  search?: string
  role?: string
  active?: boolean
  page?: number
  size?: number
}

const buildParams = (filters: UsersFilters = {}) => {
  const params = new URLSearchParams()
  if (filters.search) params.append("search", filters.search)
  if (filters.role) params.append("role", filters.role)
  if (filters.active !== undefined) params.append("active", filters.active.toString())
  if (filters.page !== undefined) params.append("page", filters.page.toString())
  if (filters.size !== undefined) params.append("size", filters.size.toString())
  return params
}

export const usersApi = {
  getAll: async (filters: UsersFilters = {}): Promise<PageResponse<UserResponse>> => {
    const params = buildParams(filters)
    const { data } = await api.get<PageResponse<UserResponse>>(`/users?${params.toString()}`)
    return data
  },

  getById: async (id: number): Promise<UserResponse> => {
    const { data } = await api.get<UserResponse>(`/users/${id}`)
    return data
  },

  create: async (body: UserRequest): Promise<UserResponse> => {
    const { data } = await api.post<UserResponse>("/users", body)
    return data
  },

  update: async (id: number, body: UserRequest): Promise<UserResponse> => {
    const { data } = await api.put<UserResponse>(`/users/${id}`, body)
    return data
  },

  deactivate: async (id: number): Promise<UserResponse> => {
    const { data } = await api.patch<UserResponse>(`/users/${id}/deactivate`)
    return data
  },

  activate: async (id: number): Promise<UserResponse> => {
    const { data } = await api.patch<UserResponse>(`/users/${id}/activate`)
    return data
  },
}
