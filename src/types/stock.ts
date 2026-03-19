import type { CatalogItemBasicDTO } from "./catalog"
import type { UserBasicDTO } from "./user"

export interface StockLocationResponse {
  id: number
  name: string
  description?: string
  address?: string
  active: boolean
  createdAt: string
}

export interface StockLocationRequest {
  name: string
  description?: string
  address?: string
  active?: boolean
}

export interface StockResponse {
  id: number
  catalogItem: CatalogItemBasicDTO
  location: StockLocationResponse
  quantity: number
  minStock: number
  maxStock?: number
  belowMinimum: boolean
  updatedAt: string
}

export type MovementType = "INBOUND" | "OUTBOUND" | "ADJUSTMENT" | "TRANSFER"

export interface StockMovementRequest {
  catalogItemId: number
  locationId: number
  targetLocationId?: number
  type: MovementType
  quantity: number
  reason?: string
  referenceId?: string
}

export interface StockMovementResponse {
  id: number
  catalogItem: CatalogItemBasicDTO
  location: StockLocationResponse
  targetLocation?: StockLocationResponse
  type: MovementType
  quantity: number
  reason?: string
  referenceId?: string
  createdBy?: UserBasicDTO
  createdAt: string
}
