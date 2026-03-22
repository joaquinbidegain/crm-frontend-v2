import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { communicationsApi } from "../api/communicationsApi"
import type { SendEmailRequest, SendSmsRequest } from "@/types/communications"

const keys = {
  emailHistory: (type: string, id: number) => ["communications", "email", type, id] as const,
  smsHistory:   (type: string, id: number) => ["communications", "sms",   type, id] as const,
}

export function useEmailHistory(entityType: string, entityId: number) {
  return useQuery({
    queryKey: keys.emailHistory(entityType, entityId),
    queryFn: () => communicationsApi.getEmailHistory(entityType, entityId),
    enabled: !!entityId,
  })
}

export function useSmsHistory(entityType: string, entityId: number) {
  return useQuery({
    queryKey: keys.smsHistory(entityType, entityId),
    queryFn: () => communicationsApi.getSmsHistory(entityType, entityId),
    enabled: !!entityId,
  })
}

export function useSendEmail(entityType: string, entityId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: SendEmailRequest) => communicationsApi.sendEmail(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.emailHistory(entityType, entityId) }),
  })
}

export function useSendSms(entityType: string, entityId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: SendSmsRequest) => communicationsApi.sendSms(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.smsHistory(entityType, entityId) }),
  })
}
