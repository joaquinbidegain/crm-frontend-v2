import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { googleCalendarApi } from "../api/googleCalendarApi"

const STATUS_KEY = ["integrations", "google", "status"] as const

export function useGoogleCalendarStatus() {
  return useQuery({
    queryKey: STATUS_KEY,
    queryFn: googleCalendarApi.getStatus,
  })
}

export function useConnectGoogleCalendar() {
  return useMutation({
    mutationFn: async () => {
      const { authUrl } = await googleCalendarApi.getAuthUrl()
      window.location.href = authUrl
    },
  })
}

export function useDisconnectGoogleCalendar() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: googleCalendarApi.disconnect,
    onSuccess: () => qc.invalidateQueries({ queryKey: STATUS_KEY }),
  })
}
