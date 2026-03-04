import { api } from "@/lib/axios"
import type {
  Opportunity,
  OpportunityCreateInput,
  OpportunityUpdateInput,
} from "@/types/opportunity"
import type { PaginatedResponse } from "@/types/api"

export const opportunitiesApi = {
  list: (params?: { page?: number; size?: number; stage?: string }) =>
    api.get<PaginatedResponse<Opportunity>>("/opportunities", { params }).then((r) => r.data),

  getById: (id: number) =>
    api.get<Opportunity>(`/opportunities/${id}`).then((r) => r.data),

  create: (body: OpportunityCreateInput) =>
    api.post<Opportunity>("/opportunities", body).then((r) => r.data),

  update: (id: number, body: OpportunityUpdateInput) =>
    api.put<Opportunity>(`/opportunities/${id}`, body).then((r) => r.data),

  delete: (id: number) => api.delete(`/opportunities/${id}`),
}
