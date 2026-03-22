export type Channel = 'WHATSAPP' | 'TELEGRAM' | 'INSTAGRAM' | 'FACEBOOK_MESSENGER'

export interface ConversationDTO {
  contactId: number
  channel: Channel
  externalId: string
  name: string | null
  lastMessage: string | null
  lastMessageAt: string | null
  unreadCount: number
  crmContactId: number | null
  assignedToUserId: number | null
  opportunityId: number | null
  conversationStatus: ConversationStatus
}

export interface MessageDTO {
  id: number
  channel: Channel
  externalMessageId: string | null
  direction: 'INBOUND' | 'OUTBOUND'
  type: string
  content: string | null
  mediaUrl: string | null
  status: string
  timestamp: string
}

export interface SocialConnectionDTO {
  id: number
  channel: Channel
  externalId: string
  displayName: string | null
  active: boolean
  createdAt: string
}

export interface CreateConnectionRequest {
  channel: Channel
  externalId: string
  accessToken: string
  displayName?: string
}

export interface SendMessageRequest {
  channel: Channel
  to: string
  type?: string
  text?: string
  mediaUrl?: string
  caption?: string
}

export interface MessagesPage {
  content: MessageDTO[]
  totalElements: number
  totalPages: number
  number: number
}

export type ConversationStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_CLIENT' | 'RESOLVED'

export interface MessageTemplateDTO {
  id: number
  channel: Channel
  name: string
  content: string
  category: string
  language: string
  variableCount: number
  createdAt: string
}

export interface CreateTemplateRequest {
  channel: Channel
  name: string
  content: string
  category?: string
  language?: string
}

export interface SendTemplateRequest {
  channel: Channel
  to: string
  templateId: number
  variables?: string[]
}

export interface CannedResponseDTO {
  id: number
  shortcut: string
  title: string
  content: string
  createdAt: string
}

export interface CreateCannedResponseRequest {
  shortcut: string
  title: string
  content: string
}

export interface DaySchedule {
  open: boolean
  start: string | null
  end: string | null
}

export interface BusinessHoursConfig {
  enabled: boolean
  autoReplyMessage: string
  timezone: string
  schedule: Record<string, DaySchedule> // MON, TUE, WED, THU, FRI, SAT, SUN
}
