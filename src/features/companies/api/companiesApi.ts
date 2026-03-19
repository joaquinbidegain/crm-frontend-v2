import api from "@/lib/axios"
import type { CompanyRequest, CompanyResponse } from "@/types/company"
import type { PageResponse } from "@/types/api"

export interface CompaniesFilters {
  name?: string
  page?: number
  size?: number
}

export const companiesApi = {
  // Listar companies con filtros y paginación
  getAll: async (filters: CompaniesFilters = {}): Promise<PageResponse<CompanyResponse>> => {
    const params = new URLSearchParams()
    if (filters.name) params.append("name", filters.name)
    if (filters.page !== undefined) params.append("page", filters.page.toString())
    if (filters.size !== undefined) params.append("size", filters.size.toString())

    const { data } = await api.get<PageResponse<CompanyResponse>>(`/companies?${params.toString()}`)
    return data
  },

  // Obtener company por ID
  getById: async (id: number): Promise<CompanyResponse> => {
    const { data } = await api.get<CompanyResponse>(`/companies/${id}`)
    return data
  },

  // Crear company
  create: async (company: CompanyRequest): Promise<CompanyResponse> => {
    const { data } = await api.post<CompanyResponse>("/companies", company)
    return data
  },

  // Actualizar company
  update: async (id: number, company: CompanyRequest): Promise<CompanyResponse> => {
    const { data } = await api.put<CompanyResponse>(`/companies/${id}`, company)
    return data
  },

  // Eliminar company
  delete: async (id: number): Promise<void> => {
    await api.delete(`/companies/${id}`)
  },

  // Obtener timeline de company
  getTimeline: async (id: number): Promise<any[]> => {
    const { data } = await api.get<any[]>(`/companies/${id}/timeline`)
    return data
  },

  // Importar CSV
  importCsv: async (file: File): Promise<{ imported: number; errors: string[] }> => {
    const formData = new FormData()
    formData.append("file", file)
    const { data } = await api.post<{ imported: number; errors: string[] }>(
      "/companies/import",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    )
    return data
  },
}
