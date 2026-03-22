export type MessageStatus = 'SENT' | 'FAILED'

export interface EmailLogResponse {
  id: number
  toAddress: string
  ccAddress?: string
  subject: string
  bodyText: string
  status: MessageStatus
  errorMessage?: string
  relatedEntityType?: string
  relatedEntityId?: number
  sentByName?: string
  sentAt: string
  createdAt: string
}

export interface SendEmailRequest {
  toAddress: string
  ccAddress?: string
  subject: string
  bodyText: string
  bodyHtml?: string
  relatedEntityType?: string
  relatedEntityId?: number
}

export interface SmsLogResponse {
  id: number
  toNumber: string
  body: string
  status: MessageStatus
  errorMessage?: string
  twilioSid?: string
  relatedEntityType?: string
  relatedEntityId?: number
  sentByName?: string
  sentAt: string
  createdAt: string
}

export interface SendSmsRequest {
  toNumber: string
  body: string
  relatedEntityType?: string
  relatedEntityId?: number
}
