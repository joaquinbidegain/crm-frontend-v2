import api from "@/lib/axios"
import type { CatalogItemRequest, CatalogItemResponse } from "@/types/catalog"
import type { PageResponse } from "@/types/api"

export interface CatalogFilters {
  search?: string
  category?: string
  active?: boolean
  page?: number
  size?: number
}

const buildParams = (f: CatalogFilters = {}) => {
  const p = new URLSearchParams()
  if (f.search) p.append("search", f.search)
  if (f.category) p.append("category", f.category)
  if (f.active !== undefined) p.append("active", String(f.active))
  if (f.page !== undefined) p.append("page", String(f.page))
  if (f.size !== undefined) p.append("size", String(f.size))
  return p
}

export const catalogApi = {
  getAll: async (filters: CatalogFilters = {}): Promise<PageResponse<CatalogItemResponse>> => {
    const { data } = await api.get<PageResponse<CatalogItemResponse>>(`/catalog?${buildParams(filters)}`)
    return data
  },

  getById: async (id: number): Promise<CatalogItemResponse> => {
    const { data } = await api.get<CatalogItemResponse>(`/catalog/${id}`)
    return data
  },

  getCategories: async (): Promise<string[]> => {
    const { data } = await api.get<string[]>("/catalog/categories")
    return data
  },

  create: async (body: CatalogItemRequest): Promise<CatalogItemResponse> => {
    const { data } = await api.post<CatalogItemResponse>("/catalog", body)
    return data
  },

  update: async (id: number, body: CatalogItemRequest): Promise<CatalogItemResponse> => {
    const { data } = await api.put<CatalogItemResponse>(`/catalog/${id}`, body)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/catalog/${id}`)
  },
}
