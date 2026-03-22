import axios from "@/lib/axios"
import type { PaymentMethod } from "@/types/vehicle"

export interface VehicleSaleRequest {
  contactId: number
  salePrice: number
  paymentMethod: PaymentMethod
  financingBank?: string
  opportunityId?: number
  reservationId?: number
  observations?: string
  soldAt?: string
}

export interface VehicleSaleResponse {
  id: number
  saleNumber: string
  vehicleId: number
  vehicleName: string
  vehicleMake: string
  vehicleModel: string
  vehicleYear: number
  vehicleVin: string | null
  vehicleColor: string | null
  vehicleMileage: number | null
  contactId: number
  contactName: string
  contactPhone: string | null
  contactEmail: string | null
  soldById: number
  soldByName: string
  opportunityId: number | null
  opportunityTitle: string | null
  salePrice: number
  paymentMethod: PaymentMethod
  financingBank: string | null
  observations: string | null
  soldAt: string
  createdAt: string
}

export interface BusinessConfig {
  businessName?: string
  cuit?: string
  address?: string
  phone?: string
  email?: string
  legalText?: string
}

export const vehicleSaleApi = {
  register: (vehicleId: number, req: VehicleSaleRequest): Promise<VehicleSaleResponse> =>
    axios.post(`/vehicles/${vehicleId}/sale`, req).then(r => r.data),

  getByVehicle: (vehicleId: number): Promise<VehicleSaleResponse> =>
    axios.get(`/vehicles/${vehicleId}/sale`).then(r => r.data),

  downloadPdf: async (vehicleId: number, saleNumber: string): Promise<void> => {
    const response = await axios.get(`/vehicles/${vehicleId}/sale/pdf`, {
      responseType: "blob",
    })
    const url = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `venta-${saleNumber}.pdf`
    link.click()
    URL.revokeObjectURL(url)
  },

  getBusinessConfig: (): Promise<BusinessConfig> =>
    axios.get(`/business-config`).then(r => r.data),

  saveBusinessConfig: (config: BusinessConfig): Promise<BusinessConfig> =>
    axios.put(`/business-config`, config).then(r => r.data),
}
