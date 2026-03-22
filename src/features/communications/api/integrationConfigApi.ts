import axios from "@/lib/axios"

export interface EmailConfigResponse {
  enabled: boolean
  configured: boolean
  host?: string
  port?: number
  username?: string
  hasPassword: boolean
  fromAddress?: string
  fromName?: string
  useTls: boolean
  updatedAt?: string
}

export interface EmailConfigRequest {
  enabled: boolean
  host?: string
  port?: number
  username?: string
  password?: string
  fromAddress?: string
  fromName?: string
  useTls: boolean
}

export interface SmsConfigResponse {
  enabled: boolean
  configured: boolean
  accountSid?: string
  hasAuthToken: boolean
  fromNumber?: string
  updatedAt?: string
}

export interface SmsConfigRequest {
  enabled: boolean
  accountSid?: string
  authToken?: string
  fromNumber?: string
}

export interface TestResult {
  success: boolean
  message: string
}

export const integrationConfigApi = {
  getEmailConfig: (): Promise<EmailConfigResponse> =>
    axios.get("/integrations/config/email").then(r => r.data),

  saveEmailConfig: (req: EmailConfigRequest): Promise<EmailConfigResponse> =>
    axios.put("/integrations/config/email", req).then(r => r.data),

  testEmail: (): Promise<TestResult> =>
    axios.post("/integrations/config/email/test").then(r => r.data),

  getSmsConfig: (): Promise<SmsConfigResponse> =>
    axios.get("/integrations/config/sms").then(r => r.data),

  saveSmsConfig: (req: SmsConfigRequest): Promise<SmsConfigResponse> =>
    axios.put("/integrations/config/sms", req).then(r => r.data),
}
