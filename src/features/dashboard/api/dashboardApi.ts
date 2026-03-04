import { api } from "@/lib/axios"

export interface DashboardStats {
  totalCompanies?: number
  totalContacts?: number
  openOpportunities?: number
  wonAmount?: number
}

export const dashboardApi = {
  getStats: () => api.get<DashboardStats>("/dashboard/stats").then((r) => r.data),
}
