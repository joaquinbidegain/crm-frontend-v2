import axios from "@/lib/axios"

export interface GoogleCalendarStatus {
  connected: boolean
  googleEmail?: string
  connectedAt?: string
}

export const googleCalendarApi = {
  getStatus: (): Promise<GoogleCalendarStatus> =>
    axios.get("/integrations/google/status").then(r => r.data),

  getAuthUrl: (): Promise<{ authUrl: string }> =>
    axios.get("/integrations/google/auth-url").then(r => r.data),

  disconnect: (): Promise<void> =>
    axios.delete("/integrations/google/disconnect").then(() => undefined),
}
