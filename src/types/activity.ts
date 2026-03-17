import type { UserBasicDTO } from "./user"
import type { CompanyBasicDTO } from "./company"
import type { ContactBasicDTO } from "./contact"
import type { OpportunityBasicDTO } from "./opportunity"

/** Coincide con backend ActivityType enum */
export type ActivityType = "CALL" | "EMAIL" | "MEETING" | "NOTE" | "OTHER"

/** Payload crear/actualizar (ActivityRequestDTO) */
export interface ActivityRequest {
  type: ActivityType
  subject: string
  description?: string
  activityDate: string
  duration?: number
  contactId?: number
  companyId?: number
  opportunityId?: number
}

/** Respuesta API (ActivityResponseDTO) */
export interface ActivityResponse {
  id: number
  type: ActivityType
  subject: string
  description?: string
  activityDate: string
  duration?: number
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
export type Activity = ActivityResponse
export type ActivityCreateInput = ActivityRequest
export type ActivityUpdateInput = Partial<ActivityRequest>
