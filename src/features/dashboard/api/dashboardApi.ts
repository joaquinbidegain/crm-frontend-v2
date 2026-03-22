import api from "@/lib/axios"

// Los tipos se mantienen genéricos por ahora; puedes afinarlos según los DTOs del backend.

export interface DateRangeParams {
  startDate?: string
  endDate?: string
}

const buildParams = (params: object) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      search.append(key, String(value))
    }
  })
  return search.toString()
}

export const dashboardApi = {
  getSalesDashboard: async (params: DateRangeParams = {}): Promise<any> => {
    const qs = buildParams(params)
    const { data } = await api.get<any>(`/dashboard/sales${qs ? `?${qs}` : ""}`)
    return data
  },

  getTeamActivity: async (params: DateRangeParams = {}): Promise<any> => {
    const qs = buildParams(params)
    const { data } = await api.get<any>(`/dashboard/team-activity${qs ? `?${qs}` : ""}`)
    return data
  },

  getConversionRates: async (params: DateRangeParams = {}): Promise<any> => {
    const qs = buildParams(params)
    const { data } = await api.get<any>(
      `/dashboard/conversion-rates${qs ? `?${qs}` : ""}`
    )
    return data
  },

  getTopPerformers: async (
    params: DateRangeParams & { limit?: number } = {}
  ): Promise<any> => {
    const qs = buildParams(params)
    const { data } = await api.get<any>(
      `/dashboard/top-performers${qs ? `?${qs}` : ""}`
    )
    return data
  },

  getUserPerformance: async (
    userId: number,
    params: DateRangeParams = {}
  ): Promise<any> => {
    const qs = buildParams(params)
    const { data } = await api.get<any>(
      `/dashboard/user-performance/${userId}${qs ? `?${qs}` : ""}`
    )
    return data
  },

  getTopCompanies: async (limit?: number): Promise<any> => {
    const qs = buildParams({ limit })
    const { data } = await api.get<any>(
      `/dashboard/top-companies${qs ? `?${qs}` : ""}`
    )
    return data
  },

  getForecast: async (months?: number): Promise<any> => {
    const qs = buildParams({ months })
    const { data } = await api.get<any>(`/dashboard/forecast${qs ? `?${qs}` : ""}`)
    return data
  },

  getOverview: async (): Promise<any> => {
    const { data } = await api.get<any>("/dashboard/overview")
    return data
  },

  getVehicleSalesMetrics: async (params: DateRangeParams = {}): Promise<VehicleSalesMetrics> => {
    const qs = buildParams(params)
    const { data } = await api.get<VehicleSalesMetrics>(`/dashboard/vehicle-sales${qs ? `?${qs}` : ""}`)
    return data
  },
}

export interface MonthlySalesSummary {
  month: string
  count: number
  revenue: number
  profit: number | null
}

export interface TopSaleDTO {
  vehicleId: number
  vehicleName: string
  salePrice: number
  costPrice: number | null
  profit: number | null
  buyerName: string
  soldByName: string
  saleNumber: string
  soldAt: string
}

export interface VehicleSalesMetrics {
  vehiclesSold: number
  totalRevenue: number
  totalCost: number | null
  totalProfit: number | null
  avgMarginPct: number | null
  avgSalePrice: number
  byMonth: MonthlySalesSummary[]
  byPaymentMethod: Record<string, number>
  topSales: TopSaleDTO[]
}
