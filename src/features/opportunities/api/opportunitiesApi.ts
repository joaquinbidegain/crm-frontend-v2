import api from "@/lib/axios"
import type { OpportunityRequest, OpportunityResponse, PipelineViewDTO } from "@/types/opportunity"
import type { PageResponse } from "@/types/api"

export interface OpportunitiesFilters {
  stageId?: number
  assignedToId?: number
  search?: string
  page?: number
  size?: number
}

export interface MoveStagePayload {
  stageId: number
}

export interface AssignOpportunityPayload {
  userId: number
}

export interface CloseOpportunityPayload {
  won: boolean
  actualCloseDate: string
  lostReason?: string
}

export const opportunitiesApi = {
  // Listar oportunidades con filtros
  getAll: async (filters: OpportunitiesFilters = {}): Promise<PageResponse<OpportunityResponse>> => {
    const params = new URLSearchParams()
    if (filters.stageId !== undefined) params.append("stageId", filters.stageId.toString())
    if (filters.assignedToId !== undefined)
      params.append("assignedToId", filters.assignedToId.toString())
    if (filters.search) params.append("search", filters.search)
    if (filters.page !== undefined) params.append("page", filters.page.toString())
    if (filters.size !== undefined) params.append("size", filters.size.toString())

    const { data } = await api.get<PageResponse<OpportunityResponse>>(
      `/opportunities?${params.toString()}`
    )
    return data
  },

  // Obtener oportunidad por ID
  getById: async (id: number): Promise<OpportunityResponse> => {
    const { data } = await api.get<OpportunityResponse>(`/opportunities/${id}`)
    return data
  },

  // Crear oportunidad
  create: async (body: OpportunityRequest): Promise<OpportunityResponse> => {
    const { data } = await api.post<OpportunityResponse>("/opportunities", body)
    return data
  },

  // Actualizar oportunidad
  update: async (id: number, body: OpportunityRequest): Promise<OpportunityResponse> => {
    const { data } = await api.put<OpportunityResponse>(`/opportunities/${id}`, body)
    return data
  },

  // Eliminar oportunidad
  delete: async (id: number): Promise<void> => {
    await api.delete(`/opportunities/${id}`)
  },

  // Mover a otra etapa
  moveToStage: async (id: number, stageId: number): Promise<OpportunityResponse> => {
    const { data } = await api.patch<OpportunityResponse>(`/opportunities/${id}/stage`, {
      stageId,
    } satisfies MoveStagePayload)
    return data
  },

  // Asignar a usuario
  assignToUser: async (id: number, userId: number): Promise<OpportunityResponse> => {
    const { data } = await api.patch<OpportunityResponse>(`/opportunities/${id}/assign`, {
      userId,
    } satisfies AssignOpportunityPayload)
    return data
  },

  // Cerrar oportunidad (ganada o perdida)
  close: async (
    id: number,
    payload: CloseOpportunityPayload
  ): Promise<OpportunityResponse> => {
    const { data } = await api.patch<OpportunityResponse>(`/opportunities/${id}/close`, payload)
    return data
  },

  // Vista de pipeline — el backend retorna un array plano por stage, lo normalizamos al shape del frontend
  getPipelineView: async (): Promise<PipelineViewDTO> => {
    const { data } = await api.get<any[]>("/opportunities/pipeline")
    const items = Array.isArray(data) ? data : []
    return {
      stages: items.map((item) => ({
        stage: {
          id: item.stageId,
          name: item.stageName,
          order: item.stageOrder ?? 0,
          color: item.stageColor ?? "#6b7280",
          defaultProbability: item.defaultProbability ?? 0,
          isClosed: item.isClosed ?? false,
          active: true,
          createdAt: "",
        },
        opportunities: item.opportunities ?? [],
        totalAmount: Number(item.totalValue ?? 0),
        count: item.count ?? 0,
      })),
    }
  },

  // Métricas de oportunidades
  getMetrics: async (): Promise<any> => {
    const { data } = await api.get<any>("/opportunities/metrics")
    return data
  },
}
