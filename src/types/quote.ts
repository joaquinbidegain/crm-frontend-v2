import type { CatalogItemBasicDTO } from "./catalog"
import type { ContactBasicDTO } from "./contact"
import type { OpportunityBasicDTO } from "./opportunity"
import type { UserBasicDTO } from "./user"

export type QuoteStatus = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED"

export interface QuoteItemRequest {
  catalogItemId: number
  quantity: number
  unitPrice: number
  discount?: number
  description?: string
}

export interface QuoteItemResponse {
  id: number
  catalogItem: CatalogItemBasicDTO
  quantity: number
  unitPrice: number
  discount: number
  subtotal: number
  description?: string
}

export interface QuoteRequest {
  opportunityId?: number
  contactId?: number
  validUntil?: string
  notes?: string
  items: QuoteItemRequest[]
}

export interface QuoteResponse {
  id: number
  quoteNumber: string
  opportunity?: OpportunityBasicDTO
  contact?: ContactBasicDTO
  status: QuoteStatus
  validUntil?: string
  notes?: string
  items: QuoteItemResponse[]
  total: number
  createdBy?: UserBasicDTO
  createdAt: string
  updatedAt: string
}

export type Quote = QuoteResponse
