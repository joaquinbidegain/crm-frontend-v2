import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { integrationConfigApi, type EmailConfigRequest, type SmsConfigRequest } from "../api/integrationConfigApi"

const keys = {
  email: ["integrations", "config", "email"] as const,
  sms:   ["integrations", "config", "sms"]   as const,
}

export function useEmailConfig() {
  return useQuery({ queryKey: keys.email, queryFn: integrationConfigApi.getEmailConfig })
}

export function useSaveEmailConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: EmailConfigRequest) => integrationConfigApi.saveEmailConfig(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.email }),
  })
}

export function useTestEmail() {
  return useMutation({ mutationFn: integrationConfigApi.testEmail })
}

export function useSmsConfig() {
  return useQuery({ queryKey: keys.sms, queryFn: integrationConfigApi.getSmsConfig })
}

export function useSaveSmsConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: SmsConfigRequest) => integrationConfigApi.saveSmsConfig(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.sms }),
  })
}
