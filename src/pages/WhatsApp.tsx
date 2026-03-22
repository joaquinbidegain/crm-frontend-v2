import { useState, useEffect, useRef } from 'react'
import { Settings, BookTemplate } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import type { Channel, ConversationDTO } from '@/features/integrations/whatsapp/types'
import { ConnectionBadge } from '@/features/integrations/whatsapp/components/ConnectionBadge'
import { ConversationList } from '@/features/integrations/whatsapp/components/ConversationList'
import { ConversationHeader } from '@/features/integrations/whatsapp/components/ConversationHeader'
import { ChatWindow } from '@/features/integrations/whatsapp/components/ChatWindow'
import { MessageInput } from '@/features/integrations/whatsapp/components/MessageInput'
import { ChannelSettings } from '@/features/integrations/whatsapp/components/ChannelSettings'
import { NewConversationModal } from '@/features/integrations/whatsapp/components/NewConversationModal'
import { CreateOpportunityModal } from '@/features/integrations/whatsapp/components/CreateOpportunityModal'
import { useConversations, useMarkAsRead, useConnections } from '@/features/integrations/whatsapp/hooks/useWhatsApp'

const CHANNEL_FILTER_OPTIONS: { value: Channel | undefined; label: string }[] = [
  { value: undefined, label: 'Todos' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'TELEGRAM', label: 'Telegram' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'FACEBOOK_MESSENGER', label: 'Facebook' },
]

function useNewMessageNotifications(conversations: ConversationDTO[]) {
  const prevTotalUnread = useRef(0)
  const initialized = useRef(false)

  useEffect(() => {
    const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

    if (!initialized.current) {
      prevTotalUnread.current = totalUnread
      initialized.current = true
      return
    }

    if (totalUnread > prevTotalUnread.current) {
      // Solicitar permiso la primera vez
      if (Notification.permission === 'default') {
        Notification.requestPermission()
      }
      if (Notification.permission === 'granted') {
        const diff = totalUnread - prevTotalUnread.current
        new Notification('Nuevo mensaje', {
          body: `Tienes ${diff} mensaje${diff > 1 ? 's' : ''} nuevo${diff > 1 ? 's' : ''}`,
          icon: '/favicon.ico',
        })
      }
    }

    prevTotalUnread.current = totalUnread
  }, [conversations])
}

export function WhatsApp() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [selected, setSelected] = useState<ConversationDTO | null>(null)
  const [whatsappConfigOpen, setWhatsappConfigOpen] = useState(false)
  const [newConvOpen, setNewConvOpen] = useState(false)
  const [createOppOpen, setCreateOppOpen] = useState(false)
  const [channelFilter, setChannelFilter] = useState<Channel | undefined>(undefined)

  const { data: conversations = [] } = useConversations(channelFilter)
  const { data: connections = [] } = useConnections()
  const { mutate: markAsRead } = useMarkAsRead()

  useNewMessageNotifications(conversations)

  // Sincronizar selected con datos actualizados de conversations
  const selectedConv = selected
    ? (conversations.find(c => c.contactId === selected.contactId) ?? selected)
    : null

  function handleSelect(conv: ConversationDTO) {
    setSelected(conv)
    if (conv.unreadCount > 0) {
      markAsRead(conv.contactId)
    }
  }

  // Solo mostrar filtros si hay más de un tipo de canal conectado
  const activeChannels = [...new Set(connections.filter(c => c.active).map(c => c.channel))]
  const showChannelFilter = activeChannels.length > 1

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      <ConversationList
        selectedContactId={selectedConv?.contactId ?? null}
        onSelect={handleSelect}
        channelFilter={channelFilter}
        onNewConversation={() => setNewConvOpen(true)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Barra superior: conexiones + filtros de canal + settings */}
        <div className="flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-3 flex-1 overflow-x-auto">
            <ConnectionBadge />
            {showChannelFilter && (
              <div className="flex items-center gap-1 px-2">
                {CHANNEL_FILTER_OPTIONS.map(opt => (
                  <button
                    key={opt.label}
                    onClick={() => setChannelFilter(opt.value)}
                    className={`rounded-md px-2 py-1 text-xs transition-colors whitespace-nowrap ${
                      channelFilter === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => setWhatsappConfigOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground shrink-0"
            title="Plantillas y respuestas rápidas de WhatsApp"
          >
            <BookTemplate className="h-3.5 w-3.5" />
            Plantillas
          </button>
          {isAdmin && (
            <Link
              to="/integrations"
              className="flex items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground shrink-0"
              title="Configurar conexiones de canales"
            >
              <Settings className="h-3.5 w-3.5" />
              Canales
            </Link>
          )}
        </div>

        {selectedConv ? (
          <>
            <ConversationHeader
              conversation={selectedConv}
              isAdmin={isAdmin}
              onCreateOpportunity={() => setCreateOppOpen(true)}
            />
            <ChatWindow contactId={selectedConv.contactId} />
            <MessageInput
              contactId={selectedConv.contactId}
              channel={selectedConv.channel}
              externalId={selectedConv.externalId}
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <p className="text-sm">Seleccioná una conversación para comenzar</p>
            {isAdmin && (
              <Link
                to="/integrations"
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs transition-colors hover:bg-accent"
              >
                <Settings className="h-3.5 w-3.5" />
                Conectar canales
              </Link>
            )}
          </div>
        )}
      </div>

      <ChannelSettings
        open={whatsappConfigOpen}
        onClose={() => setWhatsappConfigOpen(false)}
        tabs={['templates', 'canned', 'hours']}
      />

      <NewConversationModal
        open={newConvOpen}
        onClose={() => setNewConvOpen(false)}
        onCreated={() => setNewConvOpen(false)}
      />

      {selectedConv && (
        <CreateOpportunityModal
          open={createOppOpen}
          onClose={() => setCreateOppOpen(false)}
          conversation={selectedConv}
        />
      )}
    </div>
  )
}
