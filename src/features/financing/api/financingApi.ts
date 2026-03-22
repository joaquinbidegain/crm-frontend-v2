import axios from "@/lib/axios"
import type {
  FinancierResponse, FinancierRequest,
  FinancingRequestResponse, FinancingCreateRequest,
  FinancingUpdateStatusRequest, FinancingStatus,
} from "@/types/financing"
import type { PageResponse } from "@/types/api"

export const financingApi = {
  // ── Financiadores ──────────────────────────────────────────────────────────
  getFinanciers: (onlyActive = true): Promise<FinancierResponse[]> =>
    axios.get("/financiers", { params: { onlyActive } }).then(r => r.data),

  createFinancier: (req: FinancierRequest): Promise<FinancierResponse> =>
    axios.post("/financiers", req).then(r => r.data),

  updateFinancier: (id: number, req: FinancierRequest): Promise<FinancierResponse> =>
    axios.put(`/financiers/${id}`, req).then(r => r.data),

  deleteFinancier: (id: number): Promise<void> =>
    axios.delete(`/financiers/${id}`).then(() => undefined),

  // ── Solicitudes ───────────────────────────────────────────────────────────
  getRequests: (params: {
    status?: FinancingStatus
    financierId?: number
    page?: number
    size?: number
  }): Promise<PageResponse<FinancingRequestResponse>> =>
    axios.get("/financing", { params: { ...params, page: params.page ?? 0, size: params.size ?? 20 } }).then(r => r.data),

  getRequestsByVehicle: (vehicleId: number): Promise<FinancingRequestResponse[]> =>
    axios.get(`/financing/vehicle/${vehicleId}`).then(r => r.data),

  getRequest: (id: number): Promise<FinancingRequestResponse> =>
    axios.get(`/financing/${id}`).then(r => r.data),

  createRequest: (req: FinancingCreateRequest): Promise<FinancingRequestResponse> =>
    axios.post("/financing", req).then(r => r.data),

  updateStatus: (id: number, req: FinancingUpdateStatusRequest): Promise<FinancingRequestResponse> =>
    axios.patch(`/financing/${id}/status`, req).then(r => r.data),

  deleteRequest: (id: number): Promise<void> =>
    axios.delete(`/financing/${id}`).then(() => undefined),
}
