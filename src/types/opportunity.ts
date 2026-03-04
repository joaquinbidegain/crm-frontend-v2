/** Payload crear/actualizar (OpportunityDTO). Etapa por currentStageId, no por nombre. */
export interface OpportunityRequest {
  title: string
  amount?: number
  expectedCloseDate?: string
  description?: string
  companyId?: number
  primaryContactId?: number
  assignedToId?: number
  currentStageId?: number
  customFields?: Record<string, unknown>
}

/** Respuesta API (OpportunityResponseDTO) */
export interface OpportunityResponse {
  id: number
  title: string
  amount?: number
  probability?: number
  weightedAmount?: number
  expectedCloseDate?: string
  actualCloseDate?: string
  description?: string
  customFields?: Record<string, unknown>
  currentStageId?: number
  currentStageName?: string
  currentStageOrder?: number
  currentStageColor?: string
  isClosed?: boolean
  companyId?: number
  companyName?: string
  primaryContactId?: number
  primaryContactName?: string
  assignedToId?: number
  assignedToName?: string
  createdById?: number
  createdByName?: string
  createdAt: string
  updatedAt: string
}

/** DTO simplificado para relaciones (OpportunityBasicDTO) */
export interface OpportunityBasicDTO {
  id: number
  title: string
}

/** Etapas típicas de pipeline (para UI; el backend usa currentStageId) */
export type OpportunityStage =
  | "LEAD"
  | "QUALIFICATION"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "WON"
  | "LOST"

/** Alias para compatibilidad */
export type Opportunity = OpportunityResponse
export type OpportunityCreateInput = OpportunityRequest
export type OpportunityUpdateInput = Partial<OpportunityRequest>
