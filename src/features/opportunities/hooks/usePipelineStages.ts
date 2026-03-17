import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { pipelineStagesApi } from "../api/pipelineStagesApi"
import type {
  PipelineStageRequest,
  PipelineStageReorderRequest,
} from "@/types/pipelineStage"

export const pipelineStagesKeys = {
  all: ["pipeline-stages"] as const,
  lists: () => [...pipelineStagesKeys.all, "list"] as const,
  list: () => [...pipelineStagesKeys.lists()] as const,
  details: () => [...pipelineStagesKeys.all, "detail"] as const,
  detail: (id: number) => [...pipelineStagesKeys.details(), id] as const,
}

export function usePipelineStages() {
  return useQuery({
    queryKey: pipelineStagesKeys.list(),
    queryFn: () => pipelineStagesApi.getAll(),
  })
}

export function usePipelineStage(id: number) {
  return useQuery({
    queryKey: pipelineStagesKeys.detail(id),
    queryFn: () => pipelineStagesApi.getById(id),
    enabled: !!id,
  })
}

export function useCreatePipelineStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (stage: PipelineStageRequest) => pipelineStagesApi.create(stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pipelineStagesKeys.lists() })
      toast.success("Etapa creada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al crear etapa")
    },
  })
}

export function useUpdatePipelineStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PipelineStageRequest }) =>
      pipelineStagesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: pipelineStagesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: pipelineStagesKeys.lists() })
      toast.success("Etapa actualizada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al actualizar etapa")
    },
  })
}

export function useDeletePipelineStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => pipelineStagesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pipelineStagesKeys.lists() })
      toast.success("Etapa eliminada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al eliminar etapa")
    },
  })
}

export function useReorderPipelineStages() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (stages: PipelineStageReorderRequest[]) => pipelineStagesApi.reorder(stages),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pipelineStagesKeys.lists() })
      toast.success("Pipeline reordenado")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al reordenar pipeline")
    },
  })
}
