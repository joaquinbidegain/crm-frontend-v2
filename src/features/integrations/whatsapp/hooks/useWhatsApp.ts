import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { socialApi } from '../api/whatsappApi'
import type {
  Channel, ConversationStatus, SendMessageRequest,
  CreateTemplateRequest, SendTemplateRequest,
  CreateCannedResponseRequest, BusinessHoursConfig,
} from '../types'

export const socialKeys = {
  conversations: (channel?: Channel) => ['social', 'conversations', channel ?? 'all'] as const,
  messages: (contactId: number) => ['social', 'messages', contactId] as const,
  connections: (channel?: Channel) => ['social', 'connections', channel ?? 'all'] as const,
}

export function useConversations(channel?: Channel) {
  return useQuery({
    queryKey: socialKeys.conversations(channel),
    queryFn: () => socialApi.getConversations(channel),
    refetchInterval: 5000,
  })
}

export function useMessages(contactId: number | null) {
  return useInfiniteQuery({
    queryKey: socialKeys.messages(contactId ?? 0),
    queryFn: ({ pageParam = 0 }) => socialApi.getMessages(contactId!, pageParam as number),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.content.length, 0)
      return loaded < lastPage.totalElements ? allPages.length : undefined
    },
    initialPageParam: 0,
    enabled: contactId !== null,
    refetchInterval: 5000,
  })
}

export function useSendMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ contactId: _id, req }: { contactId: number; req: SendMessageRequest }) =>
      socialApi.sendMessage(req),
    onSuccess: (_, { contactId }) => {
      qc.invalidateQueries({ queryKey: socialKeys.messages(contactId) })
      qc.invalidateQueries({ queryKey: ['social', 'conversations'] })
    },
  })
}

export function useMarkAsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (contactId: number) => socialApi.markAsRead(contactId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useLinkContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ socialContactId, crmContactId }: { socialContactId: number; crmContactId: number }) =>
      socialApi.linkContact(socialContactId, crmContactId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useUnlinkContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (socialContactId: number) => socialApi.unlinkContact(socialContactId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useAssignConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ contactId, userId }: { contactId: number; userId: number }) =>
      socialApi.assignConversation(contactId, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useUnassignConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (contactId: number) => socialApi.unassignConversation(contactId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useLinkOpportunity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ contactId, opportunityId }: { contactId: number; opportunityId: number }) =>
      socialApi.linkOpportunity(contactId, opportunityId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useUnlinkOpportunity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (contactId: number) => socialApi.unlinkOpportunity(contactId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useConnections(channel?: Channel) {
  return useQuery({
    queryKey: socialKeys.connections(channel),
    queryFn: () => socialApi.getConnections(channel),
  })
}

export function useCreateConnection() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: socialApi.createConnection,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'connections'] }),
  })
}

export function useDeleteConnection() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => socialApi.deleteConnection(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'connections'] }),
  })
}

export function useUpdateConversationStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ contactId, status }: { contactId: number; status: ConversationStatus }) =>
      socialApi.updateConversationStatus(contactId, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'conversations'] }),
  })
}

export function useTemplates(channel?: Channel) {
  return useQuery({
    queryKey: ['social', 'templates', channel ?? 'all'],
    queryFn: () => socialApi.getTemplates(channel),
  })
}

export function useCreateTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: CreateTemplateRequest) => socialApi.createTemplate(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'templates'] }),
  })
}

export function useUpdateTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: number; req: CreateTemplateRequest }) =>
      socialApi.updateTemplate(id, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'templates'] }),
  })
}

export function useDeleteTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => socialApi.deleteTemplate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'templates'] }),
  })
}

export function useSendTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ contactId, req }: { contactId: number; req: SendTemplateRequest }) =>
      socialApi.sendTemplate(req),
    onSuccess: (_, { contactId }) => {
      qc.invalidateQueries({ queryKey: socialKeys.messages(contactId) })
      qc.invalidateQueries({ queryKey: ['social', 'conversations'] })
    },
  })
}

export function useCannedResponses(query?: string) {
  return useQuery({
    queryKey: ['social', 'canned', query ?? ''],
    queryFn: () => socialApi.getCannedResponses(query),
  })
}

export function useCreateCannedResponse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: CreateCannedResponseRequest) => socialApi.createCannedResponse(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'canned'] }),
  })
}

export function useUpdateCannedResponse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: number; req: CreateCannedResponseRequest }) =>
      socialApi.updateCannedResponse(id, req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'canned'] }),
  })
}

export function useDeleteCannedResponse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => socialApi.deleteCannedResponse(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'canned'] }),
  })
}

export function useBusinessHours() {
  return useQuery({
    queryKey: ['social', 'business-hours'],
    queryFn: () => socialApi.getBusinessHours(),
  })
}

export function useSaveBusinessHours() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (config: BusinessHoursConfig) => socialApi.saveBusinessHours(config),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social', 'business-hours'] }),
  })
}
