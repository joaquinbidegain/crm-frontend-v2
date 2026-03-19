import api from "@/lib/axios"
import type { ContactRequest, ContactResponse } from "@/types/contact"
import type { PageResponse } from "@/types/api"

export interface ContactsFilters {
  search?: string
  companyId?: number
  page?: number
  size?: number
}

export const contactsApi = {
  // Listar contactos con filtros y paginación
  getAll: async (filters: ContactsFilters = {}): Promise<PageResponse<ContactResponse>> => {
    const params = new URLSearchParams()
    if (filters.search) params.append("search", filters.search)
    if (filters.companyId !== undefined) params.append("companyId", filters.companyId.toString())
    if (filters.page !== undefined) params.append("page", filters.page.toString())
    if (filters.size !== undefined) params.append("size", filters.size.toString())

    const { data } = await api.get<PageResponse<ContactResponse>>(
      `/contacts?${params.toString()}`
    )
    return data
  },

  // Obtener contacto por ID
  getById: async (id: number): Promise<ContactResponse> => {
    const { data } = await api.get<ContactResponse>(`/contacts/${id}`)
    return data
  },

  // Crear contacto
  create: async (contact: ContactRequest): Promise<ContactResponse> => {
    const { data } = await api.post<ContactResponse>("/contacts", contact)
    return data
  },

  // Actualizar contacto
  update: async (id: number, contact: ContactRequest): Promise<ContactResponse> => {
    const { data } = await api.put<ContactResponse>(`/contacts/${id}`, contact)
    return data
  },

  // Eliminar contacto
  delete: async (id: number): Promise<void> => {
    await api.delete(`/contacts/${id}`)
  },

  // Obtener timeline de contacto
  getTimeline: async (id: number): Promise<any[]> => {
    const { data } = await api.get<any[]>(`/contacts/${id}/timeline`)
    return data
  },

  // Importar CSV
  importCsv: async (file: File): Promise<{ imported: number; errors: string[] }> => {
    const formData = new FormData()
    formData.append("file", file)
    const { data } = await api.post<{ imported: number; errors: string[] }>(
      "/contacts/import",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    )
    return data
  },

  // Obtener contactos de una compañía
  getByCompany: async (
    companyId: number,
    filters: Omit<ContactsFilters, "companyId"> = {}
  ): Promise<PageResponse<ContactResponse>> => {
    const params = new URLSearchParams()
    if (filters.search) params.append("search", filters.search)
    if (filters.page !== undefined) params.append("page", filters.page.toString())
    if (filters.size !== undefined) params.append("size", filters.size.toString())

    const { data } = await api.get<PageResponse<ContactResponse>>(
      `/companies/${companyId}/contacts?${params.toString()}`
    )
    return data
  },
}
