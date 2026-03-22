import axios from "@/lib/axios"
import type { PageResponse } from "@/types/api"

export interface WebhookSubscriptionRequest {
  name: string
  url: string
  secret?: string
  events: string[]
  active: boolean
}

export interface WebhookSubscription {
  id: number
  name: string
  url: string
  events: string[]
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface WebhookDelivery {
  id: number
  subscriptionId: number
  subscriptionName: string
  eventType: string
  statusCode: number | null
  responseBody: string | null
  success: boolean
  attemptCount: number
  errorMessage: string | null
  createdAt: string
}

export const WEBHOOK_EVENTS = [
  { value: "vehicle.created", label: "Vehículo creado" },
  { value: "vehicle.updated", label: "Vehículo actualizado" },
  { value: "vehicle.status_changed", label: "Estado del vehículo cambiado" },
  { value: "vehicle.deleted", label: "Vehículo eliminado" },
]

export const webhookApi = {
  list: (): Promise<WebhookSubscription[]> =>
    axios.get("/webhooks/subscriptions").then(r => r.data),

  getById: (id: number): Promise<WebhookSubscription> =>
    axios.get(`/webhooks/subscriptions/${id}`).then(r => r.data),

  create: (req: WebhookSubscriptionRequest): Promise<WebhookSubscription> =>
    axios.post("/webhooks/subscriptions", req).then(r => r.data),

  update: (id: number, req: WebhookSubscriptionRequest): Promise<WebhookSubscription> =>
    axios.put(`/webhooks/subscriptions/${id}`, req).then(r => r.data),

  delete: (id: number): Promise<void> =>
    axios.delete(`/webhooks/subscriptions/${id}`).then(() => undefined),

  getDeliveries: (id: number, page = 0, size = 20): Promise<PageResponse<WebhookDelivery>> =>
    axios.get(`/webhooks/subscriptions/${id}/deliveries`, { params: { page, size } }).then(r => r.data),
}
