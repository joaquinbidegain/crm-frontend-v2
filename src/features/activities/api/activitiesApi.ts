import api from "@/lib/axios"
import type { ActivityRequest, ActivityResponse } from "@/types/activity"
import type { PageResponse } from "@/types/api"

export interface ActivitiesFilters {
  page?: number
  size?: number
}

const buildPageParams = (filters: ActivitiesFilters = {}) => {
  const params = new URLSearchParams()
  if (filters.page !== undefined) params.append("page", filters.page.toString())
  if (filters.size !== undefined) params.append("size", filters.size.toString())
  return params
}

export const activitiesApi = {
  // Listar actividades con paginación
  getAll: async (filters: ActivitiesFilters = {}): Promise<PageResponse<ActivityResponse>> => {
    const params = buildPageParams(filters)
    const { data } = await api.get<PageResponse<ActivityResponse>>(
      `/activities?${params.toString()}`
    )
    return data
  },

  // Obtener por ID
  getById: async (id: number): Promise<ActivityResponse> => {
    const { data } = await api.get<ActivityResponse>(`/activities/${id}`)
    return data
  },

  // Crear actividad
  create: async (body: ActivityRequest): Promise<ActivityResponse> => {
    const { data } = await api.post<ActivityResponse>("/activities", body)
    return data
  },

  // Actualizar actividad
  update: async (id: number, body: ActivityRequest): Promise<ActivityResponse> => {
    const { data } = await api.put<ActivityResponse>(`/activities/${id}`, body)
    return data
  },

  // Eliminar
  delete: async (id: number): Promise<void> => {
    await api.delete(`/activities/${id}`)
  },

  // Actividades por contacto
  getByContact: async (
    contactId: number,
    filters: ActivitiesFilters = {}
  ): Promise<PageResponse<ActivityResponse>> => {
    const params = buildPageParams(filters)
    const { data } = await api.get<PageResponse<ActivityResponse>>(
      `/activities/contact/${contactId}?${params.toString()}`
    )
    return data
  },

  // Actividades por compañía
  getByCompany: async (
    companyId: number,
    filters: ActivitiesFilters = {}
  ): Promise<PageResponse<ActivityResponse>> => {
    const params = buildPageParams(filters)
    const { data } = await api.get<PageResponse<ActivityResponse>>(
      `/activities/company/${companyId}?${params.toString()}`
    )
    return data
  },

  // Actividades por oportunidad
  getByOpportunity: async (
    opportunityId: number,
    filters: ActivitiesFilters = {}
  ): Promise<PageResponse<ActivityResponse>> => {
    const params = buildPageParams(filters)
    const { data } = await api.get<PageResponse<ActivityResponse>>(
      `/activities/opportunity/${opportunityId}?${params.toString()}`
    )
    return data
  },
}

