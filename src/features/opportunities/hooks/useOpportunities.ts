import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  opportunitiesApi,
  type OpportunitiesFilters,
} from "../api/opportunitiesApi"
import type { OpportunityRequest, PipelineViewDTO, OpportunityResponse } from "@/types/opportunity"

export const opportunitiesKeys = {
  all: ["opportunities"] as const,
  lists: () => [...opportunitiesKeys.all, "list"] as const,
  list: (filters: OpportunitiesFilters) => [...opportunitiesKeys.lists(), filters] as const,
  details: () => [...opportunitiesKeys.all, "detail"] as const,
  detail: (id: number) => [...opportunitiesKeys.details(), id] as const,
  pipeline: () => [...opportunitiesKeys.all, "pipeline"] as const,
  metrics: () => [...opportunitiesKeys.all, "metrics"] as const,
}

export function useOpportunities(filters: OpportunitiesFilters = {}) {
  return useQuery({
    queryKey: opportunitiesKeys.list(filters),
    queryFn: () => opportunitiesApi.getAll(filters),
  })
}

export function useOpportunity(id: number | null) {
  return useQuery({
    queryKey: opportunitiesKeys.detail(id ?? 0),
    queryFn: () => opportunitiesApi.getById(id!),
    enabled: !!id,
  })
}

export function useCreateOpportunity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: OpportunityRequest) => opportunitiesApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.lists() })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.pipeline() })
      toast.success("Oportunidad creada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al crear oportunidad")
    },
  })
}

export function useUpdateOpportunity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: OpportunityRequest }) =>
      opportunitiesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.lists() })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.pipeline() })
      toast.success("Oportunidad actualizada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al actualizar oportunidad")
    },
  })
}

export function useDeleteOpportunity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => opportunitiesApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.lists() })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.pipeline() })
      toast.success("Oportunidad eliminada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al eliminar oportunidad")
    },
  })
}

export function useMoveOpportunityToStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stageId }: { id: number; stageId: number }) =>
      opportunitiesApi.moveToStage(id, stageId),
    onMutate: async ({ id, stageId }) => {
      await queryClient.cancelQueries({ queryKey: opportunitiesKeys.pipeline() })
      const previous = queryClient.getQueryData<PipelineViewDTO>(opportunitiesKeys.pipeline())
      queryClient.setQueryData<PipelineViewDTO>(opportunitiesKeys.pipeline(), (old) => {
        if (!old) return old
        let moved: OpportunityResponse | undefined
        const stages = old.stages.map((s) => {
          const filtered = s.opportunities.filter((o) => o.id !== id)
          if (filtered.length !== s.opportunities.length) moved = s.opportunities.find((o) => o.id === id)
          const totalAmount = filtered.reduce((sum, o) => sum + (o.amount ?? 0), 0)
          return { ...s, opportunities: filtered, count: filtered.length, totalAmount }
        })
        if (!moved) return old
        return {
          ...old,
          stages: stages.map((s) => {
            if (s.stage.id !== stageId) return s
            const newOpps = [...s.opportunities, { ...moved!, currentStageId: stageId }]
            const totalAmount = newOpps.reduce((sum, o) => sum + (o.amount ?? 0), 0)
            return { ...s, opportunities: newOpps, count: newOpps.length, totalAmount }
          }),
        }
      })
      return { previous }
    },
    onError: (_err, _vars, context: any) => {
      if (context?.previous) queryClient.setQueryData(opportunitiesKeys.pipeline(), context.previous)
      toast.error("Error al mover la oportunidad")
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.pipeline() })
    },
  })
}

export function useAssignOpportunity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, userId }: { id: number; userId: number }) =>
      opportunitiesApi.assignToUser(id, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.lists() })
      toast.success("Oportunidad reasignada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al reasignar oportunidad")
    },
  })
}

export function useCloseOpportunity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      won,
      actualCloseDate,
      lostReason,
    }: {
      id: number
      won: boolean
      actualCloseDate: string
      lostReason?: string
    }) => opportunitiesApi.close(id, { won, actualCloseDate, lostReason }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.lists() })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.pipeline() })
      queryClient.invalidateQueries({ queryKey: opportunitiesKeys.metrics() })
      toast.success("Oportunidad cerrada")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al cerrar oportunidad")
    },
  })
}

export function usePipelineView() {
  return useQuery({
    queryKey: opportunitiesKeys.pipeline(),
    queryFn: () => opportunitiesApi.getPipelineView() as Promise<PipelineViewDTO>,
  })
}

export function useOpportunityMetrics() {
  return useQuery({
    queryKey: opportunitiesKeys.metrics(),
    queryFn: () => opportunitiesApi.getMetrics(),
  })
}
