import api from "@/lib/axios"
import type {
  VehicleRequest,
  VehicleResponse,
  VehicleReservationRequest,
  VehicleReservationResponse,
  VehiclePublicationResponse,
  VehicleImageResponse,
  VehicleStatus,
  VehicleCondition,
} from "@/types/vehicle"
import type { PageResponse } from "@/types/api"

export interface VehicleFilters {
  search?: string
  status?: VehicleStatus
  condition?: VehicleCondition
  make?: string
  active?: boolean
  page?: number
  size?: number
}

const buildParams = (f: VehicleFilters = {}) => {
  const p = new URLSearchParams()
  if (f.search) p.append("search", f.search)
  if (f.status) p.append("status", f.status)
  if (f.condition) p.append("condition", f.condition)
  if (f.make) p.append("make", f.make)
  if (f.active !== undefined) p.append("active", String(f.active))
  if (f.page !== undefined) p.append("page", String(f.page))
  if (f.size !== undefined) p.append("size", String(f.size))
  return p
}

const num = (v: number | undefined) => (v != null && !isNaN(v) ? v : undefined)

const sanitize = (body: VehicleRequest): VehicleRequest => ({
  ...body,
  sku: body.sku?.trim() || undefined,
  vin: body.vin?.trim() || undefined,
  locationId: body.locationId || undefined,
  year: num(body.year),
  mileage: num(body.mileage),
  basePrice: num(body.basePrice),
  costPrice: num(body.costPrice),
})

export const vehicleApi = {
  getAll: async (filters: VehicleFilters = {}): Promise<PageResponse<VehicleResponse>> => {
    const { data } = await api.get<PageResponse<VehicleResponse>>(`/vehicles?${buildParams(filters)}`)
    return data
  },

  getById: async (id: number): Promise<VehicleResponse> => {
    const { data } = await api.get<VehicleResponse>(`/vehicles/${id}`)
    return data
  },

  create: async (body: VehicleRequest): Promise<VehicleResponse> => {
    const { data } = await api.post<VehicleResponse>("/vehicles", sanitize(body))
    return data
  },

  update: async (id: number, body: VehicleRequest): Promise<VehicleResponse> => {
    const { data } = await api.put<VehicleResponse>(`/vehicles/${id}`, sanitize(body))
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/vehicles/${id}`)
  },

  changeStatus: async (id: number, status: VehicleStatus): Promise<VehicleResponse> => {
    const { data } = await api.patch<VehicleResponse>(`/vehicles/${id}/status?status=${status}`)
    return data
  },

  getMakes: async (): Promise<string[]> => {
    const { data } = await api.get<string[]>("/vehicles/makes")
    return data
  },

  getModelsByMake: async (make: string): Promise<string[]> => {
    const { data } = await api.get<string[]>(`/vehicles/makes/${encodeURIComponent(make)}/models`)
    return data
  },

  getReservationsByVehicle: async (vehicleId: number): Promise<VehicleReservationResponse[]> => {
    const { data } = await api.get<VehicleReservationResponse[]>(`/vehicles/${vehicleId}/reservations`)
    return data
  },

  createReservation: async (body: VehicleReservationRequest): Promise<VehicleReservationResponse> => {
    const { data } = await api.post<VehicleReservationResponse>("/vehicles/reservations", body)
    return data
  },

  cancelReservation: async (reservationId: number): Promise<void> => {
    await api.delete(`/vehicles/reservations/${reservationId}`)
  },

  getImages: async (vehicleId: number): Promise<VehicleImageResponse[]> => {
    const { data } = await api.get<VehicleImageResponse[]>(`/vehicles/${vehicleId}/images`)
    return data
  },

  uploadImage: async (vehicleId: number, file: File): Promise<VehicleImageResponse> => {
    const form = new FormData()
    form.append("file", file)
    const { data } = await api.post<VehicleImageResponse>(`/vehicles/${vehicleId}/images`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return data
  },

  deleteImage: async (vehicleId: number, imageId: number): Promise<void> => {
    await api.delete(`/vehicles/${vehicleId}/images/${imageId}`)
  },

  setPrimaryImage: async (vehicleId: number, imageId: number): Promise<VehicleImageResponse> => {
    const { data } = await api.patch<VehicleImageResponse>(`/vehicles/${vehicleId}/images/${imageId}/primary`)
    return data
  },

  deletePublication: async (vehicleId: number, publicationId: number): Promise<void> => {
    await api.delete(`/vehicles/${vehicleId}/publications/${publicationId}`)
  },

  getPublications: async (vehicleId: number): Promise<VehiclePublicationResponse[]> => {
    const { data } = await api.get<VehiclePublicationResponse[]>(`/vehicles/${vehicleId}/publications`)
    return data
  },

  savePublication: async (
    vehicleId: number,
    body: {
      channel: string
      postId?: string
      postUrl?: string
      publishedTitle?: string
      publishedPrice?: number
      publishedDescription?: string
      publishedImageUrl?: string
    }
  ): Promise<VehiclePublicationResponse> => {
    const { data } = await api.post<VehiclePublicationResponse>(`/vehicles/${vehicleId}/publications`, body)
    return data
  },

  getReservationsByContact: async (
    contactId: number,
    page = 0
  ): Promise<PageResponse<VehicleReservationResponse>> => {
    const { data } = await api.get<PageResponse<VehicleReservationResponse>>(
      `/vehicles/reservations/contact/${contactId}?page=${page}`
    )
    return data
  },
}
