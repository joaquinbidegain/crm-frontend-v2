import type { PipelineStageResponse } from "./pipelineStage"

/** Payload crear/actualizar (OpportunityDTO). Etapa por currentStageId, no por nombre. */
export interface OpportunityRequest {
  title: string
  amount?: number
  probability?: number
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
  lostReason?: string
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

/** Payload mover oportunidad a otra etapa */
export interface OpportunityMoveStageRequest {
  stageId: number
}

/** Payload asignar oportunidad a usuario */
export interface OpportunityAssignRequest {
  userId: number
}

/** Payload cerrar oportunidad (ganada o perdida) */
export interface OpportunityCloseRequest {
  won: boolean
  actualCloseDate: string
  lostReason?: string
}

/** Vista de pipeline agrupada por etapa */
export interface PipelineViewDTO {
  stages: Array<{
    stage: PipelineStageResponse
    opportunities: OpportunityResponse[]
    totalAmount: number
    count: number
  }>
}

/** Métricas agregadas de oportunidades */
export interface OpportunityMetricsDTO {
  totalOpportunities: number
  totalValue: number
  weightedValue: number
  conversionRate: number
  wonCount: number
  lostCount: number
  openCount: number
}

/** Alias para compatibilidad */
export type Opportunity = OpportunityResponse
export type OpportunityCreateInput = OpportunityRequest
export type OpportunityUpdateInput = Partial<OpportunityRequest>
