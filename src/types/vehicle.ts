export type VehicleStatus = "AVAILABLE" | "RESERVED" | "SOLD" | "IN_TRANSIT"
export type VehicleCondition = "NEW" | "USED"
export type PaymentMethod = "CASH" | "FINANCING" | "TRANSFER" | "CHECK"
export type FuelType = "GASOLINE" | "DIESEL" | "ELECTRIC" | "HYBRID"
export type TransmissionType = "MANUAL" | "AUTOMATIC" | "CVT"

export interface VehicleRequest {
  // CatalogItem base fields
  name: string
  description?: string
  sku?: string
  basePrice?: number
  unit?: string
  category?: string
  active?: boolean
  // Vehicle-specific fields
  vin?: string
  make: string
  model: string
  version?: string
  year?: number
  color?: string
  mileage?: number
  condition: VehicleCondition
  fuelType?: FuelType
  transmission?: TransmissionType
  engineSize?: string
  costPrice?: number
  vehicleStatus?: VehicleStatus
  locationId?: number
}

export interface VehicleResponse {
  id: number
  // CatalogItem base fields
  name: string
  description?: string
  sku?: string
  basePrice?: number
  unit?: string
  category?: string
  active: boolean
  createdAt: string
  updatedAt: string
  createdByName?: string
  // Vehicle-specific fields
  vin?: string
  make: string
  model: string
  version?: string
  year?: number
  color?: string
  mileage?: number
  condition: VehicleCondition
  fuelType?: FuelType
  transmission?: TransmissionType
  engineSize?: string
  costPrice?: number
  vehicleStatus: VehicleStatus
  locationId?: number
  locationName?: string
  primaryImageUrl?: string
  publishedChannels?: string[]
}

export interface VehicleReservationRequest {
  vehicleId: number
  contactId: number
  opportunityId?: number
  expiresAt?: string
  notes?: string
}

export interface VehicleReservationResponse {
  id: number
  vehicleId: number
  vehicleName: string
  vehicleMake: string
  vehicleModel: string
  vehicleYear?: number
  contactId: number
  contactName: string
  opportunityId?: number
  opportunityTitle?: string
  reservedAt: string
  expiresAt?: string
  notes?: string
  active: boolean
  createdByName: string
  createdAt: string
}

export interface VehicleImageResponse {
  id: number
  vehicleId: number
  url: string
  displayOrder: number
  primary: boolean
  uploadedByName?: string
  uploadedAt: string
}

export interface VehiclePublicationResponse {
  id: number
  vehicleId: number
  channel: string
  postId?: string
  postUrl?: string
  publishedByName?: string
  publishedAt: string
  publishedTitle?: string
  publishedPrice?: number
  publishedDescription?: string
  publishedImageUrl?: string
}

export type Vehicle = VehicleResponse
