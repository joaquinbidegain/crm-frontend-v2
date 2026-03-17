/** Payload crear/actualizar (PipelineStageDTO) */
export interface PipelineStageRequest {
  name: string
  defaultProbability: number
  color: string
  isClosed: boolean
}

/** Respuesta API (PipelineStageResponseDTO) */
export interface PipelineStageResponse {
  id: number
  name: string
  order: number
  defaultProbability: number
  color: string
  isClosed: boolean
  active: boolean
  createdAt: string
}

/** Payload para reordenar una etapa */
export interface PipelineStageReorderRequest {
  id: number
  newOrder: number
}

/** Alias para compatibilidad */
export type PipelineStage = PipelineStageResponse
