import api from "@/lib/axios"
import type {
  StockLocationRequest,
  StockLocationResponse,
  StockMovementRequest,
  StockMovementResponse,
  StockResponse,
} from "@/types/stock"
import type { PageResponse } from "@/types/api"

export const stockApi = {
  // Locations
  getLocations: async (all = false): Promise<StockLocationResponse[]> => {
    const { data } = await api.get<StockLocationResponse[]>(`/stock/locations?all=${all}`)
    return data
  },
  createLocation: async (body: StockLocationRequest): Promise<StockLocationResponse> => {
    const { data } = await api.post<StockLocationResponse>("/stock/locations", body)
    return data
  },
  updateLocation: async (id: number, body: StockLocationRequest): Promise<StockLocationResponse> => {
    const { data } = await api.put<StockLocationResponse>(`/stock/locations/${id}`, body)
    return data
  },

  // Stock
  getAllStock: async (page = 0, size = 20): Promise<PageResponse<StockResponse>> => {
    const { data } = await api.get<PageResponse<StockResponse>>(`/stock?page=${page}&size=${size}`)
    return data
  },
  getStockByItem: async (itemId: number): Promise<StockResponse[]> => {
    const { data } = await api.get<StockResponse[]>(`/stock/item/${itemId}`)
    return data
  },
  getLowStock: async (): Promise<StockResponse[]> => {
    const { data } = await api.get<StockResponse[]>("/stock/low")
    return data
  },
  getLowStockCount: async (): Promise<number> => {
    const { data } = await api.get<{ count: number }>("/stock/low/count")
    return data.count
  },
  updateStockConfig: async (
    itemId: number,
    locationId: number,
    minStock?: number,
    maxStock?: number
  ): Promise<StockResponse> => {
    const params = new URLSearchParams()
    if (minStock !== undefined) params.append("minStock", String(minStock))
    if (maxStock !== undefined) params.append("maxStock", String(maxStock))
    const { data } = await api.patch<StockResponse>(
      `/stock/item/${itemId}/location/${locationId}/config?${params}`
    )
    return data
  },

  // Movements
  registerMovement: async (body: StockMovementRequest): Promise<StockMovementResponse> => {
    const { data } = await api.post<StockMovementResponse>("/stock/movements", body)
    return data
  },
  getMovements: async (
    itemId?: number,
    locationId?: number,
    page = 0,
    size = 20
  ): Promise<PageResponse<StockMovementResponse>> => {
    const params = new URLSearchParams()
    if (itemId) params.append("itemId", String(itemId))
    if (locationId) params.append("locationId", String(locationId))
    params.append("page", String(page))
    params.append("size", String(size))
    const { data } = await api.get<PageResponse<StockMovementResponse>>(`/stock/movements?${params}`)
    return data
  },
}
