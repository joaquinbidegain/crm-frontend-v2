import api from "@/lib/axios"
import type { QuoteRequest, QuoteResponse, QuoteStatus } from "@/types/quote"
import type { PageResponse } from "@/types/api"

export interface QuoteFilters {
  status?: QuoteStatus
  search?: string
  page?: number
  size?: number
}

const buildParams = (f: QuoteFilters = {}) => {
  const p = new URLSearchParams()
  if (f.status) p.append("status", f.status)
  if (f.search) p.append("search", f.search)
  if (f.page !== undefined) p.append("page", String(f.page))
  if (f.size !== undefined) p.append("size", String(f.size))
  return p
}

export const quoteApi = {
  getAll: async (filters: QuoteFilters = {}): Promise<PageResponse<QuoteResponse>> => {
    const { data } = await api.get<PageResponse<QuoteResponse>>(`/quotes?${buildParams(filters)}`)
    return data
  },

  getById: async (id: number): Promise<QuoteResponse> => {
    const { data } = await api.get<QuoteResponse>(`/quotes/${id}`)
    return data
  },

  getByOpportunity: async (opportunityId: number): Promise<QuoteResponse[]> => {
    const { data } = await api.get<QuoteResponse[]>(`/quotes/opportunity/${opportunityId}`)
    return data
  },

  getByContact: async (contactId: number): Promise<QuoteResponse[]> => {
    const { data } = await api.get<QuoteResponse[]>(`/quotes/contact/${contactId}`)
    return data
  },

  create: async (body: QuoteRequest): Promise<QuoteResponse> => {
    const { data } = await api.post<QuoteResponse>("/quotes", body)
    return data
  },

  update: async (id: number, body: QuoteRequest): Promise<QuoteResponse> => {
    const { data } = await api.put<QuoteResponse>(`/quotes/${id}`, body)
    return data
  },

  updateStatus: async (id: number, status: QuoteStatus): Promise<QuoteResponse> => {
    const { data } = await api.patch<QuoteResponse>(`/quotes/${id}/status`, { status })
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/quotes/${id}`)
  },
}
