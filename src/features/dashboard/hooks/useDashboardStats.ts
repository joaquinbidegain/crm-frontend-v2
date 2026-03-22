import { useQuery } from "@tanstack/react-query"
import { dashboardApi, type DateRangeParams } from "../api/dashboardApi"

export function useSalesDashboard(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "sales", params],
    queryFn: () => dashboardApi.getSalesDashboard(params),
  })
}

export function useTeamActivity(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "team-activity", params],
    queryFn: () => dashboardApi.getTeamActivity(params),
  })
}

export function useConversionRates(params: DateRangeParams = {}, enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "conversion-rates", params],
    queryFn: () => dashboardApi.getConversionRates(params),
    enabled,
  })
}

export function useTopPerformers(
  params: DateRangeParams & { limit?: number } = {},
  enabled = true
) {
  return useQuery({
    queryKey: ["dashboard", "top-performers", params],
    queryFn: () => dashboardApi.getTopPerformers(params),
    enabled,
  })
}

export function useUserPerformance(userId: number, params: DateRangeParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "user-performance", userId, params],
    queryFn: () => dashboardApi.getUserPerformance(userId, params),
    enabled: !!userId,
  })
}

export function useTopCompanies(limit?: number) {
  return useQuery({
    queryKey: ["dashboard", "top-companies", limit],
    queryFn: () => dashboardApi.getTopCompanies(limit),
  })
}

export function useForecast(months?: number, enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "forecast", months],
    queryFn: () => dashboardApi.getForecast(months),
    enabled,
  })
}

export function useDashboardOverview() {
  return useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: () => dashboardApi.getOverview(),
  })
}

/** Alias usado por Dashboard.tsx — llama a /dashboard/overview */
export function useDashboardStats() {
  return useDashboardOverview()
}

export function useVehicleSalesMetrics(params: DateRangeParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "vehicle-sales", params],
    queryFn: () => dashboardApi.getVehicleSalesMetrics(params),
  })
}
