import axios from "@/lib/axios"
import type {
  EmailLogResponse, SendEmailRequest,
  SmsLogResponse, SendSmsRequest,
} from "@/types/communications"

export const communicationsApi = {
  // ── Email ──────────────────────────────────────────────────────────────────
  sendEmail: (req: SendEmailRequest): Promise<EmailLogResponse> =>
    axios.post("/communications/email", req).then(r => r.data),

  getEmailHistory: (entityType: string, entityId: number): Promise<EmailLogResponse[]> =>
    axios.get("/communications/email", { params: { entityType, entityId } }).then(r => r.data),

  // ── SMS ───────────────────────────────────────────────────────────────────
  sendSms: (req: SendSmsRequest): Promise<SmsLogResponse> =>
    axios.post("/communications/sms", req).then(r => r.data),

  getSmsHistory: (entityType: string, entityId: number): Promise<SmsLogResponse[]> =>
    axios.get("/communications/sms", { params: { entityType, entityId } }).then(r => r.data),
}
