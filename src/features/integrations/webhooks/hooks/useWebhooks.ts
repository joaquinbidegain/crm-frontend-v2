import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { webhookApi, type WebhookSubscriptionRequest } from "../api/webhookApi"

const SUBS_KEY = ["webhooks", "subscriptions"] as const

export function useWebhookSubscriptions() {
  return useQuery({
    queryKey: SUBS_KEY,
    queryFn: webhookApi.list,
  })
}

export function useCreateWebhook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: WebhookSubscriptionRequest) => webhookApi.create(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: SUBS_KEY }),
  })
}

export function useUpdateWebhook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: number; req: WebhookSubscriptionRequest }) =>
      webhookApi.update(id, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: SUBS_KEY }),
  })
}

export function useDeleteWebhook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => webhookApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: SUBS_KEY }),
  })
}

export function useWebhookDeliveries(id: number, enabled = true) {
  return useQuery({
    queryKey: ["webhooks", "deliveries", id],
    queryFn: () => webhookApi.getDeliveries(id),
    enabled,
  })
}
