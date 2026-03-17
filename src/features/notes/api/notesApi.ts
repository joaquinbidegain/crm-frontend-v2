import api from "@/lib/axios"
import type { NoteRequest, NoteResponse } from "@/types/note"

export interface NotesFilters {
  page?: number
  size?: number
  contactId?: number
  companyId?: number
  opportunityId?: number
}

const buildParams = (filters: NotesFilters = {}) => {
  const params = new URLSearchParams()
  if (filters.page !== undefined) params.append("page", filters.page.toString())
  if (filters.size !== undefined) params.append("size", filters.size.toString())
  if (filters.contactId !== undefined) params.append("contactId", filters.contactId.toString())
  if (filters.companyId !== undefined) params.append("companyId", filters.companyId.toString())
  if (filters.opportunityId !== undefined)
    params.append("opportunityId", filters.opportunityId.toString())
  return params
}

export const notesApi = {
  // Listar notas con paginación
  getAll: async (filters: NotesFilters = {}): Promise<NoteResponse[]> => {
    const params = buildParams(filters)
    const { data } = await api.get<any>(`/notes?${params.toString()}`)
    return Array.isArray(data) ? data : (data?.content ?? [])
  },

  // Obtener por ID
  getById: async (id: number): Promise<NoteResponse> => {
    const { data } = await api.get<NoteResponse>(`/notes/${id}`)
    return data
  },

  // Crear nota
  create: async (body: NoteRequest): Promise<NoteResponse> => {
    const { data } = await api.post<NoteResponse>("/notes", body)
    return data
  },

  // Actualizar nota
  update: async (id: number, body: NoteRequest): Promise<NoteResponse> => {
    const { data } = await api.put<NoteResponse>(`/notes/${id}`, body)
    return data
  },

  // Eliminar
  delete: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}`)
  },

  // Fijar / desfijar nota
  togglePin: async (id: number): Promise<NoteResponse> => {
    const { data } = await api.patch<NoteResponse>(`/notes/${id}/pin`)
    return data
  },
}

