import type { UserBasicDTO } from "./user"
import type { CompanyBasicDTO } from "./company"
import type { ContactBasicDTO } from "./contact"
import type { OpportunityBasicDTO } from "./opportunity"

/** Payload crear/actualizar (NoteRequestDTO) */
export interface NoteRequest {
  content: string
  isPinned?: boolean
  contactId?: number
  companyId?: number
  opportunityId?: number
}

/** Respuesta API (NoteResponseDTO) */
export interface NoteResponse {
  id: number
  content: string
  preview?: string
  isPinned?: boolean
  relatedEntityType?: string
  relatedEntityId?: number
  contact?: ContactBasicDTO
  company?: CompanyBasicDTO
  opportunity?: OpportunityBasicDTO
  createdBy?: UserBasicDTO
  createdAt: string
  updatedAt: string
}

/** Alias para compatibilidad */
export type Note = NoteResponse
export type NoteCreateInput = NoteRequest
export type NoteUpdateInput = Partial<NoteRequest>
