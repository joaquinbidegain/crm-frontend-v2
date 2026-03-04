import { api } from "@/lib/axios"
import type { Company, CompanyCreateInput, CompanyUpdateInput } from "@/types/company"
import type { PaginatedResponse } from "@/types/api"

export const companiesApi = {
  list: (params?: { page?: number; size?: number; search?: string }) =>
    api.get<PaginatedResponse<Company>>("/companies", { params }).then((r) => r.data),

  getById: (id: number) => api.get<Company>(`/companies/${id}`).then((r) => r.data),

  create: (body: CompanyCreateInput) => api.post<Company>("/companies", body).then((r) => r.data),

  update: (id: number, body: CompanyUpdateInput) =>
    api.put<Company>(`/companies/${id}`, body).then((r) => r.data),

  delete: (id: number) => api.delete(`/companies/${id}`),
}
