import api from "@/lib/axios"
import type {
  PipelineStageResponse,
  PipelineStageRequest,
  PipelineStageReorderRequest,
} from "@/types/pipelineStage"

export const pipelineStagesApi = {
  getAll: async (): Promise<PipelineStageResponse[]> => {
    const { data } = await api.get<PipelineStageResponse[]>("/pipeline/stages")
    return data
  },

  getById: async (id: number): Promise<PipelineStageResponse> => {
    const { data } = await api.get<PipelineStageResponse>(`/pipeline/stages/${id}`)
    return data
  },

  create: async (stage: PipelineStageRequest): Promise<PipelineStageResponse> => {
    const { data } = await api.post<PipelineStageResponse>("/pipeline/stages", stage)
    return data
  },

  update: async (id: number, stage: PipelineStageRequest): Promise<PipelineStageResponse> => {
    const { data } = await api.put<PipelineStageResponse>(`/pipeline/stages/${id}`, stage)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/pipeline/stages/${id}`)
  },

  reorder: async (stages: PipelineStageReorderRequest[]): Promise<void> => {
    await api.put("/pipeline/stages/reorder", { stages })
  },
}
