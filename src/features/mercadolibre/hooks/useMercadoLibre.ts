import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { mlApi, type PublishVehiclePayload, type SyncResult } from "../api/mlApi"

const mlKeys = {
  all: ["ml"] as const,
  connections: () => [...mlKeys.all, "connections"] as const,
  listings: (vehicleId?: number) => [...mlKeys.all, "listings", vehicleId] as const,
  questions: () => [...mlKeys.all, "questions"] as const,
}

export function useMlConnections() {
  return useQuery({
    queryKey: mlKeys.connections(),
    queryFn: mlApi.listConnections,
    retry: false,  // ml-hub may not be running in all envs
  })
}

export function useMlListings(connectionId?: number) {
  return useQuery({
    queryKey: mlKeys.listings(),
    queryFn: () => mlApi.listingsByConnection(connectionId!),
    enabled: !!connectionId,
    retry: false,
  })
}

export function useMlListingsByVehicle(crmVehicleId?: number) {
  return useQuery({
    queryKey: mlKeys.listings(crmVehicleId),
    queryFn: () => mlApi.listingsByVehicle(crmVehicleId!),
    enabled: !!crmVehicleId,
    retry: false,
  })
}

export function useMlUnansweredQuestions() {
  return useQuery({
    queryKey: mlKeys.questions(),
    queryFn: mlApi.unansweredQuestions,
    retry: false,
  })
}

export function usePublishVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: PublishVehiclePayload) => mlApi.publishVehicle(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: mlKeys.all }),
  })
}

export function usePauseListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => mlApi.pauseListing(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: mlKeys.all }),
  })
}

export function useActivateListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => mlApi.activateListing(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: mlKeys.all }),
  })
}

export function useCloseListing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => mlApi.closeListing(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: mlKeys.all }),
  })
}

export function useAnswerQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, connectionId, text }: { id: number; connectionId: number; text: string }) =>
      mlApi.answerQuestion(id, connectionId, text),
    onSuccess: () => qc.invalidateQueries({ queryKey: mlKeys.questions() }),
  })
}

export function useSyncCatalog(onSuccess?: (result: SyncResult) => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (connectionId: number) => mlApi.syncCatalog(connectionId),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: mlKeys.all })
      onSuccess?.(result)
    },
  })
}
