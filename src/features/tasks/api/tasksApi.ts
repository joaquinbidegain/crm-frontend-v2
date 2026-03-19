import api from "@/lib/axios"
import type { TaskRequest, TaskResponse, TaskStatus } from "@/types/task"
import type { PageResponse } from "@/types/api"

export interface TasksFilters {
  status?: TaskStatus
  page?: number
  size?: number
}

const buildParams = (filters: TasksFilters = {}) => {
  const params = new URLSearchParams()
  if (filters.status) params.append("status", filters.status)
  if (filters.page !== undefined) params.append("page", filters.page.toString())
  if (filters.size !== undefined) params.append("size", filters.size.toString())
  return params
}

export const tasksApi = {
  // Listar tareas con filtros y paginación
  getAll: async (filters: TasksFilters = {}): Promise<PageResponse<TaskResponse>> => {
    const params = buildParams(filters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks?${params.toString()}`
    )
    return data
  },

  // Obtener por ID
  getById: async (id: number): Promise<TaskResponse> => {
    const { data } = await api.get<TaskResponse>(`/tasks/${id}`)
    return data
  },

  // Crear tarea
  create: async (body: TaskRequest): Promise<TaskResponse> => {
    const { data } = await api.post<TaskResponse>("/tasks", body)
    return data
  },

  // Actualizar tarea
  update: async (id: number, body: TaskRequest): Promise<TaskResponse> => {
    const { data } = await api.put<TaskResponse>(`/tasks/${id}`, body)
    return data
  },

  // Eliminar
  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`)
  },

  // Completar tarea
  complete: async (id: number): Promise<TaskResponse> => {
    const { data } = await api.patch<TaskResponse>(`/tasks/${id}/complete`)
    return data
  },

  // Tareas vencidas
  getOverdue: async (filters: Omit<TasksFilters, "status"> = {}): Promise<
    PageResponse<TaskResponse>
  > => {
    const params = buildParams(filters as TasksFilters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks/overdue?${params.toString()}`
    )
    return data
  },

  // Tareas asignadas a un usuario
  getByAssignedUser: async (
    userId: number,
    filters: Omit<TasksFilters, "status"> = {}
  ): Promise<PageResponse<TaskResponse>> => {
    const params = buildParams(filters as TasksFilters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks/assigned/${userId}?${params.toString()}`
    )
    return data
  },

  // Tareas por contacto
  getByContact: async (
    contactId: number,
    filters: Omit<TasksFilters, "status"> = {}
  ): Promise<PageResponse<TaskResponse>> => {
    const params = buildParams(filters as TasksFilters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks/contact/${contactId}?${params.toString()}`
    )
    return data
  },

  // Tareas por empresa
  getByCompany: async (
    companyId: number,
    filters: Omit<TasksFilters, "status"> = {}
  ): Promise<PageResponse<TaskResponse>> => {
    const params = buildParams(filters as TasksFilters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks/company/${companyId}?${params.toString()}`
    )
    return data
  },

  // Tareas por oportunidad
  getByOpportunity: async (
    opportunityId: number,
    filters: Omit<TasksFilters, "status"> = {}
  ): Promise<PageResponse<TaskResponse>> => {
    const params = buildParams(filters as TasksFilters)
    const { data } = await api.get<PageResponse<TaskResponse>>(
      `/tasks/opportunity/${opportunityId}?${params.toString()}`
    )
    return data
  },
}

