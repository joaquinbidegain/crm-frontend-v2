import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Link2, UserCheck, Briefcase, ChevronDown, UserX, BriefcaseIcon } from 'lucide-react'
import { useAssignConversation, useUnassignConversation, useLinkOpportunity, useUnlinkOpportunity, useUpdateConversationStatus } from '../hooks/useWhatsApp'
import { contactsApi } from '@/features/contacts/api/contactsApi'
import { usersApi } from '@/features/users/api/usersApi'
import { opportunitiesApi } from '@/features/opportunities/api/opportunitiesApi'
import { useQuery } from '@tanstack/react-query'
import { LinkContactModal } from './LinkContactModal'
import type { ConversationDTO, ConversationStatus } from '../types'

const STATUS_OPTIONS: { value: ConversationStatus; label: string; color: string }[] = [
  { value: 'OPEN', label: 'Abierta', color: 'text-blue-500' },
  { value: 'IN_PROGRESS', label: 'En progreso', color: 'text-yellow-500' },
  { value: 'WAITING_CLIENT', label: 'Esperando cliente', color: 'text-orange-500' },
  { value: 'RESOLVED', label: 'Resuelta', color: 'text-green-500' },
]

const STATUS_DOT: Record<ConversationStatus, string> = {
  OPEN: 'bg-blue-400',
  IN_PROGRESS: 'bg-yellow-400',
  WAITING_CLIENT: 'bg-orange-400',
  RESOLVED: 'bg-green-400',
}

const CHANNEL_LABELS: Record<string, string> = {
  WHATSAPP: 'WhatsApp',
  TELEGRAM: 'Telegram',
  INSTAGRAM: 'Instagram',
  FACEBOOK_MESSENGER: 'Facebook',
}

const CHANNEL_COLORS: Record<string, string> = {
  WHATSAPP: 'bg-green-500',
  TELEGRAM: 'bg-blue-500',
  INSTAGRAM: 'bg-pink-500',
  FACEBOOK_MESSENGER: 'bg-blue-700',
}

function StatusSelector({ conversation }: { conversation: ConversationDTO }) {
  const [open, setOpen] = useState(false)
  const { mutate: updateStatus } = useUpdateConversationStatus()
  const current = STATUS_OPTIONS.find(s => s.value === conversation.conversationStatus) ?? STATUS_OPTIONS[0]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-accent"
      >
        <span className={`h-2 w-2 rounded-full ${STATUS_DOT[conversation.conversationStatus] ?? 'bg-gray-400'}`} />
        <span>{current.label}</span>
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-md border border-border bg-background shadow-md">
            {STATUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => {
                  updateStatus({ contactId: conversation.contactId, status: opt.value })
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-accent"
              >
                <span className={`h-2 w-2 rounded-full ${STATUS_DOT[opt.value]}`} />
                <span className={opt.value === conversation.conversationStatus ? 'font-medium' : ''}>{opt.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

interface Props {
  conversation: ConversationDTO
  isAdmin: boolean
  onCreateOpportunity?: () => void
}

function AssignDropdown({ conversation }: { conversation: ConversationDTO }) {
  const [open, setOpen] = useState(false)
  const { mutate: assign } = useAssignConversation()
  const { mutate: unassign } = useUnassignConversation()
  const { data } = useQuery({
    queryKey: ['users', 'list'],
    queryFn: () => usersApi.getAll({ size: 50 }),
    enabled: open,
  })
  const users = data?.content ?? []

  const { data: assignedUser } = useQuery({
    queryKey: ['user', conversation.assignedToUserId],
    queryFn: () => usersApi.getById(conversation.assignedToUserId!),
    enabled: conversation.assignedToUserId != null,
  })

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-accent"
      >
        <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="max-w-[80px] truncate">
          {assignedUser ? assignedUser.fullName : 'Asignar'}
        </span>
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-md border border-border bg-background shadow-md">
            {conversation.assignedToUserId && (
              <button
                onClick={() => { unassign(conversation.contactId); setOpen(false) }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-accent"
              >
                <UserX className="h-3.5 w-3.5" />
                Desasignar
              </button>
            )}
            {users.map(u => (
              <button
                key={u.id}
                onClick={() => { assign({ contactId: conversation.contactId, userId: u.id }); setOpen(false) }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-accent"
              >
                {u.fullName}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function OpportunityDropdown({ conversation, onCreateOpportunity }: { conversation: ConversationDTO; onCreateOpportunity?: () => void }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { mutate: link } = useLinkOpportunity()
  const { mutate: unlink } = useUnlinkOpportunity()

  const { data } = useQuery({
    queryKey: ['opportunities', 'search', search],
    queryFn: () => opportunitiesApi.getAll({ search: search || undefined, size: 10 }),
    enabled: open,
  })
  const opps = data?.content ?? []

  const { data: linkedOpp } = useQuery({
    queryKey: ['opportunity', conversation.opportunityId],
    queryFn: () => opportunitiesApi.getById(conversation.opportunityId!),
    enabled: conversation.opportunityId != null,
  })

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-accent"
      >
        <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="max-w-[80px] truncate">
          {linkedOpp ? linkedOpp.title : 'Oportunidad'}
        </span>
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded-md border border-border bg-background shadow-md">
            <div className="p-2 border-b border-border">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar oportunidad..."
                className="w-full rounded-md border border-input bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                autoFocus
              />
            </div>
            {conversation.opportunityId && (
              <button
                onClick={() => { unlink(conversation.contactId); setOpen(false) }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-accent"
              >
                <BriefcaseIcon className="h-3.5 w-3.5" />
                Desvincular oportunidad
              </button>
            )}
            {opps.map(o => (
              <button
                key={o.id}
                onClick={() => { link({ contactId: conversation.contactId, opportunityId: o.id }); setOpen(false) }}
                className="flex w-full flex-col px-3 py-2 text-left text-xs hover:bg-accent"
              >
                <span className="font-medium truncate">{o.title}</span>
                {o.companyName && <span className="text-muted-foreground">{o.companyName}</span>}
              </button>
            ))}
            {onCreateOpportunity && (
              <div className="border-t border-border">
                <button
                  onClick={() => { setOpen(false); onCreateOpportunity() }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs text-primary hover:bg-accent"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  Nueva oportunidad
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export function ConversationHeader({ conversation, isAdmin, onCreateOpportunity }: Props) {
  const [linkOpen, setLinkOpen] = useState(false)

  const { data: crmContact } = useQuery({
    queryKey: ['contact', conversation.crmContactId],
    queryFn: () => contactsApi.getById(conversation.crmContactId!),
    enabled: conversation.crmContactId != null,
  })

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-2.5">
        {/* Info del contacto */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`flex h-5 w-9 shrink-0 items-center justify-center rounded text-[10px] font-bold text-white ${CHANNEL_COLORS[conversation.channel]}`}>
            {CHANNEL_LABELS[conversation.channel]?.slice(0, 2) ?? conversation.channel.slice(0, 2)}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold truncate">
                {conversation.name ?? conversation.externalId}
              </span>
              {crmContact && (
                <Link
                  to={`/contacts/${conversation.crmContactId}`}
                  className="flex items-center gap-0.5 text-xs text-primary hover:underline shrink-0"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span className="hidden sm:inline">{crmContact.fullName}</span>
                </Link>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{conversation.externalId}</p>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {/* Estado */}
          <StatusSelector conversation={conversation} />

          {/* Vincular contacto CRM */}
          <button
            onClick={() => setLinkOpen(true)}
            title={conversation.crmContactId ? 'Contacto vinculado (click para cambiar)' : 'Vincular contacto CRM'}
            className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-accent"
          >
            <Link2 className={`h-3.5 w-3.5 ${conversation.crmContactId ? 'text-green-500' : 'text-muted-foreground'}`} />
            <span className="hidden sm:inline">
              {conversation.crmContactId ? 'Vinculado' : 'Vincular'}
            </span>
          </button>

          {/* Asignar agente */}
          {isAdmin && <AssignDropdown conversation={conversation} />}

          {/* Oportunidad: vincular existente o crear nueva */}
          <OpportunityDropdown conversation={conversation} onCreateOpportunity={onCreateOpportunity} />
        </div>
      </div>

      <LinkContactModal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        conversation={conversation}
      />
    </>
  )
}
