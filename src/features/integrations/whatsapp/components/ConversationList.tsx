import { useState } from 'react'
import { Search, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useConversations } from '../hooks/useWhatsApp'
import type { Channel, ConversationDTO, ConversationStatus } from '../types'

interface Props {
  selectedContactId: number | null
  onSelect: (conv: ConversationDTO) => void
  channelFilter?: Channel
  onNewConversation?: () => void
}

const CHANNEL_LABELS: Record<string, string> = {
  WHATSAPP: 'WA',
  TELEGRAM: 'TG',
  INSTAGRAM: 'IG',
  FACEBOOK_MESSENGER: 'FB',
}

const STATUS_FILTER_OPTIONS: { value: ConversationStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todas' },
  { value: 'OPEN', label: 'Abiertas' },
  { value: 'IN_PROGRESS', label: 'En progreso' },
  { value: 'WAITING_CLIENT', label: 'Esperando' },
  { value: 'RESOLVED', label: 'Resueltas' },
]

const STATUS_DOT: Record<ConversationStatus, string> = {
  OPEN: 'bg-blue-400',
  IN_PROGRESS: 'bg-yellow-400',
  WAITING_CLIENT: 'bg-orange-400',
  RESOLVED: 'bg-green-400',
}

const CHANNEL_COLORS: Record<string, string> = {
  WHATSAPP: 'bg-green-500',
  TELEGRAM: 'bg-blue-500',
  INSTAGRAM: 'bg-pink-500',
  FACEBOOK_MESSENGER: 'bg-blue-700',
}

function formatTime(ts: string | null): string {
  if (!ts) return ''
  const d = new Date(ts)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString([], { day: '2-digit', month: '2-digit' })
}

export function ConversationList({ selectedContactId, onSelect, channelFilter, onNewConversation }: Props) {
  const { data: conversations = [], isLoading } = useConversations(channelFilter)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ConversationStatus | 'ALL'>('ALL')

  const filtered = conversations.filter(c => {
    const matchesSearch = !search.trim() ||
      (c.name ?? c.externalId).toLowerCase().includes(search.toLowerCase()) ||
      c.externalId.includes(search)
    const matchesStatus = statusFilter === 'ALL' || c.conversationStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-sm font-semibold">Conversaciones</span>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            title="Nueva conversación"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filtro de estado */}
      <div className="flex overflow-x-auto gap-1 px-3 py-2 border-b border-border">
        {STATUS_FILTER_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors',
              statusFilter === opt.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Búsqueda */}
      <div className="px-3 py-2 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar conversación..."
            className="w-full rounded-md border border-input bg-background py-1.5 pl-7 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>

      {/* Lista */}
      {isLoading ? (
        <div className="p-4 text-sm text-muted-foreground">Cargando...</div>
      ) : filtered.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">
          {search ? 'Sin resultados' : 'Sin conversaciones aún'}
        </p>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {filtered.map((conv: ConversationDTO) => (
            <button
              key={`${conv.channel}-${conv.externalId}`}
              onClick={() => onSelect(conv)}
              className={cn(
                'flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-accent',
                selectedContactId === conv.contactId && 'bg-accent'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn('h-2 w-2 shrink-0 rounded-full', STATUS_DOT[conv.conversationStatus] ?? 'bg-gray-400')}
                    title={conv.conversationStatus}
                  />
                  <span className={cn(
                    'flex h-4 w-7 shrink-0 items-center justify-center rounded text-[9px] font-bold text-white',
                    CHANNEL_COLORS[conv.channel]
                  )}>
                    {CHANNEL_LABELS[conv.channel] ?? conv.channel}
                  </span>
                  <span className={cn(
                    'text-sm truncate',
                    conv.unreadCount > 0 ? 'font-semibold' : 'font-medium'
                  )}>
                    {conv.name ?? conv.externalId}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">{formatTime(conv.lastMessageAt)}</span>
                  {conv.unreadCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
              {conv.lastMessage && (
                <span className={cn(
                  'text-xs truncate pl-9',
                  conv.unreadCount > 0 ? 'text-foreground' : 'text-muted-foreground'
                )}>
                  {conv.lastMessage}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </aside>
  )
}
