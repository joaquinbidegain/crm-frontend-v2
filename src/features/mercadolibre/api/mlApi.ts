import axios from "axios"

// ml-hub runs on port 8082, proxied via /ml
const ml = axios.create({
  baseURL: "/ml",
  headers: { "X-Internal-Key": "dev-secret-key-change-in-prod" },
})

export interface MlConnection {
  id: number
  crmUserId: number
  mlUserId: string
  mlNickname: string
  active: boolean
  expiresAt: string
  createdAt: string
}

export interface MlListing {
  id: number
  crmVehicleId: number
  connectionId: number
  mlItemId: string
  permalink: string
  status: "PENDING" | "ACTIVE" | "PAUSED" | "CLOSED" | "ERROR"
  price: number
  listingTypeId: string
  createdAt: string
  updatedAt: string
}

export interface MlQuestion {
  id: number
  mlQuestionId: number
  mlItemId: string
  buyerNickname: string
  questionText: string
  answerText: string | null
  status: "UNANSWERED" | "ANSWERED" | "DELETED"
  questionDate: string
  answerDate: string | null
}

export interface PublishVehiclePayload {
  connectionId: number
  crmVehicleId: number
  title: string
  price: number
  description?: string
  condition: "new" | "used"
  imageUrls?: string[]
  listingTypeId?: string
  brand?: string
  model?: string
  version?: string
  year?: number
  kilometers?: number
  fuelType?: string
  transmission?: string
  doors?: number
  color?: string
  vehicleCondition?: string
}

export interface SyncError {
  mlItemId: string
  title: string
  reason: string
}

export interface SyncResult {
  connectionId: number
  mlNickname: string
  total: number
  imported: number
  skipped: number
  errors: SyncError[]
}

export const mlApi = {
  // ── OAuth ─────────────────────────────────────────────────────────────────

  getAuthUrl: async (crmUserId: number): Promise<string> => {
    const { data } = await ml.get<string>("/oauth/authorize", { params: { crmUserId } })
    return data
  },

  listConnections: async (): Promise<MlConnection[]> => {
    const { data } = await ml.get<MlConnection[]>("/oauth/connections")
    return data
  },

  deactivateConnection: async (id: number): Promise<void> => {
    await ml.delete(`/oauth/connections/${id}`)
  },

  // ── Listings ──────────────────────────────────────────────────────────────

  publishVehicle: async (payload: PublishVehiclePayload): Promise<MlListing> => {
    const { data } = await ml.post<MlListing>("/listings", payload)
    return data
  },

  listingsByVehicle: async (crmVehicleId: number): Promise<MlListing[]> => {
    const { data } = await ml.get<MlListing[]>(`/listings/vehicle/${crmVehicleId}`)
    return data
  },

  listingsByConnection: async (connectionId: number): Promise<MlListing[]> => {
    const { data } = await ml.get<MlListing[]>(`/listings/connection/${connectionId}`)
    return data
  },

  pauseListing: async (id: number): Promise<MlListing> => {
    const { data } = await ml.patch<MlListing>(`/listings/${id}/pause`)
    return data
  },

  activateListing: async (id: number): Promise<MlListing> => {
    const { data } = await ml.patch<MlListing>(`/listings/${id}/activate`)
    return data
  },

  closeListing: async (id: number): Promise<MlListing> => {
    const { data } = await ml.patch<MlListing>(`/listings/${id}/close`)
    return data
  },

  // ── Questions ─────────────────────────────────────────────────────────────

  unansweredQuestions: async (): Promise<MlQuestion[]> => {
    const { data } = await ml.get<MlQuestion[]>("/questions/unanswered")
    return data
  },

  answerQuestion: async (id: number, connectionId: number, text: string): Promise<MlQuestion> => {
    const { data } = await ml.post<MlQuestion>(`/questions/${id}/answer`, { text }, {
      params: { connectionId },
    })
    return data
  },

  // ── Catalog Sync ──────────────────────────────────────────────────────────

  syncCatalog: async (connectionId: number): Promise<SyncResult> => {
    const { data } = await ml.post<SyncResult>(`/sync/${connectionId}`)
    return data
  },
}
