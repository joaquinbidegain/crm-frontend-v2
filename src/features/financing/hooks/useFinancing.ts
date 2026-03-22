import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { financingApi } from "../api/financingApi"
import type { FinancierRequest, FinancingCreateRequest, FinancingUpdateStatusRequest, FinancingStatus } from "@/types/financing"

const keys = {
  financiers:          (onlyActive?: boolean) => ["financiers", onlyActive ?? true] as const,
  requests:            (filters?: object)      => ["financing", "requests", filters] as const,
  requestsByVehicle:   (vehicleId: number)     => ["financing", "vehicle", vehicleId] as const,
  request:             (id: number)            => ["financing", id] as const,
}

// ── Financiadores ─────────────────────────────────────────────────────────────

export function useFinanciers(onlyActive = true) {
  return useQuery({
    queryKey: keys.financiers(onlyActive),
    queryFn: () => financingApi.getFinanciers(onlyActive),
  })
}

export function useCreateFinancier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: FinancierRequest) => financingApi.createFinancier(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["financiers"] }),
  })
}

export function useUpdateFinancier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: number; req: FinancierRequest }) =>
      financingApi.updateFinancier(id, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["financiers"] }),
  })
}

export function useDeleteFinancier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => financingApi.deleteFinancier(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["financiers"] }),
  })
}

// ── Solicitudes ───────────────────────────────────────────────────────────────

export function useFinancingRequests(filters: {
  status?: FinancingStatus
  financierId?: number
  page?: number
  size?: number
} = {}) {
  return useQuery({
    queryKey: keys.requests(filters),
    queryFn: () => financingApi.getRequests(filters),
  })
}

export function useFinancingRequestsByVehicle(vehicleId?: number) {
  return useQuery({
    queryKey: keys.requestsByVehicle(vehicleId!),
    queryFn: () => financingApi.getRequestsByVehicle(vehicleId!),
    enabled: !!vehicleId,
  })
}

export function useCreateFinancingRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: FinancingCreateRequest) => financingApi.createRequest(req),
    onSuccess: (_, req) => {
      qc.invalidateQueries({ queryKey: ["financing"] })
      qc.invalidateQueries({ queryKey: keys.requestsByVehicle(req.vehicleId) })
    },
  })
}

export function useUpdateFinancingStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: number; req: FinancingUpdateStatusRequest }) =>
      financingApi.updateStatus(id, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["financing"] }),
  })
}

export function useDeleteFinancingRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => financingApi.deleteRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["financing"] }),
  })
}
