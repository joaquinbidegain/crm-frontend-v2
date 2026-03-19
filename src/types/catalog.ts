import type { UserBasicDTO } from "./user"

export interface CatalogItemResponse {
  id: number
  name: string
  description?: string
  sku?: string
  basePrice?: number
  unit?: string
  category?: string
  active: boolean
  itemType: string
  createdBy?: UserBasicDTO
  createdAt: string
  updatedAt: string
}

export interface CatalogItemBasicDTO {
  id: number
  name: string
  sku?: string
  basePrice?: number
  unit?: string
  category?: string
}

export interface CatalogItemRequest {
  name: string
  description?: string
  sku?: string
  basePrice?: number
  unit?: string
  category?: string
  active?: boolean
}

export type CatalogItem = CatalogItemResponse
