import axios from 'axios'
import type {
  Channel, ConversationDTO, ConversationStatus, MessageDTO, MessagesPage,
  SocialConnectionDTO, CreateConnectionRequest, SendMessageRequest,
  MessageTemplateDTO, CreateTemplateRequest, SendTemplateRequest,
  CannedResponseDTO, CreateCannedResponseRequest, BusinessHoursConfig,
} from '../types'

const social = axios.create({ baseURL: '/wa/api/v1' })

export const socialApi = {
  getConversations(channel?: Channel): Promise<ConversationDTO[]> {
    return social.get('/conversations', { params: channel ? { channel } : undefined }).then(r => r.data)
  },

  getMessages(contactId: number, page = 0, size = 50): Promise<MessagesPage> {
    return social.get(`/conversations/${contactId}/messages`, { params: { page, size } }).then(r => r.data)
  },

  sendMessage(req: SendMessageRequest): Promise<MessageDTO> {
    return social.post('/messages/send', req).then(r => r.data)
  },

  markAsRead(contactId: number): Promise<void> {
    return social.patch(`/conversations/${contactId}/read`).then(() => undefined)
  },

  linkContact(socialContactId: number, crmContactId: number): Promise<void> {
    return social.patch(`/contacts/${socialContactId}/link`, { crmContactId }).then(() => undefined)
  },

  unlinkContact(socialContactId: number): Promise<void> {
    return social.delete(`/contacts/${socialContactId}/link`).then(() => undefined)
  },

  assignConversation(contactId: number, userId: number): Promise<void> {
    return social.patch(`/conversations/${contactId}/assign`, { userId }).then(() => undefined)
  },

  unassignConversation(contactId: number): Promise<void> {
    return social.delete(`/conversations/${contactId}/assign`).then(() => undefined)
  },

  linkOpportunity(contactId: number, opportunityId: number): Promise<void> {
    return social.patch(`/conversations/${contactId}/opportunity`, { opportunityId }).then(() => undefined)
  },

  unlinkOpportunity(contactId: number): Promise<void> {
    return social.delete(`/conversations/${contactId}/opportunity`).then(() => undefined)
  },

  updateConversationStatus(contactId: number, status: ConversationStatus): Promise<void> {
    return social.patch(`/conversations/${contactId}/status`, { status }).then(() => undefined)
  },

  // Templates
  getTemplates(channel?: Channel): Promise<MessageTemplateDTO[]> {
    return social.get('/templates', { params: channel ? { channel } : undefined }).then(r => r.data)
  },
  createTemplate(req: CreateTemplateRequest): Promise<MessageTemplateDTO> {
    return social.post('/templates', req).then(r => r.data)
  },
  updateTemplate(id: number, req: CreateTemplateRequest): Promise<MessageTemplateDTO> {
    return social.put(`/templates/${id}`, req).then(r => r.data)
  },
  deleteTemplate(id: number): Promise<void> {
    return social.delete(`/templates/${id}`).then(() => undefined)
  },
  sendTemplate(req: SendTemplateRequest): Promise<MessageDTO> {
    return social.post('/templates/send', req).then(r => r.data)
  },

  // Canned responses
  getCannedResponses(query?: string): Promise<CannedResponseDTO[]> {
    return social.get('/canned-responses', { params: query ? { query } : undefined }).then(r => r.data)
  },
  createCannedResponse(req: CreateCannedResponseRequest): Promise<CannedResponseDTO> {
    return social.post('/canned-responses', req).then(r => r.data)
  },
  updateCannedResponse(id: number, req: CreateCannedResponseRequest): Promise<CannedResponseDTO> {
    return social.put(`/canned-responses/${id}`, req).then(r => r.data)
  },
  deleteCannedResponse(id: number): Promise<void> {
    return social.delete(`/canned-responses/${id}`).then(() => undefined)
  },

  getConnections(channel?: Channel): Promise<SocialConnectionDTO[]> {
    return social.get('/connections', { params: channel ? { channel } : undefined }).then(r => r.data)
  },

  createConnection(req: CreateConnectionRequest): Promise<SocialConnectionDTO> {
    return social.post('/connections', req).then(r => r.data)
  },

  deleteConnection(id: number): Promise<void> {
    return social.delete(`/connections/${id}`).then(() => undefined)
  },

  getBusinessHours(): Promise<BusinessHoursConfig> {
    return social.get('/business-hours').then(r => r.data)
  },

  saveBusinessHours(config: BusinessHoursConfig): Promise<BusinessHoursConfig> {
    return social.put('/business-hours', config).then(r => r.data)
  },
}
