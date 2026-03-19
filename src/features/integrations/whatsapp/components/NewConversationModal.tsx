import { useState } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useContacts } from '@/features/contacts/hooks/useContacts'
import { useSendMessage, useConnections } from '../hooks/useWhatsApp'
import { useDebounce } from '@/hooks/useDebounce'
import type { Channel, ConversationDTO } from '../types'

const CHANNEL_OPTIONS: { value: Channel; label: string }[] = [
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'TELEGRAM', label: 'Telegram' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'FACEBOOK_MESSENGER', label: 'Facebook Messenger' },
]

interface Props {
  open: boolean
  onClose: () => void
  onCreated: (conv: Pick<ConversationDTO, 'contactId' | 'channel' | 'externalId' | 'name'>) => void
}

export function NewConversationModal({ open, onClose, onCreated }: Props) {
  const [channel, setChannel] = useState<Channel>('WHATSAPP')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const debouncedSearch = useDebounce(search, 300)
  const { data: contactsPage } = useContacts({ search: debouncedSearch || undefined, size: 8 })
  const contacts = contactsPage?.content ?? []

  const { data: connections = [] } = useConnections()
  const activeChannels = connections.filter(c => c.active).map(c => c.channel)

  const { mutate: sendMessage, isPending } = useSendMessage()

  function selectContact(phone: string, name: string) {
    setPhone(phone)
    setSearch(name)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimPhone = phone.trim()
    const trimMsg = message.trim()

    if (!trimPhone) { setError('El destinatario es requerido'); return }
    if (!trimMsg) { setError('El mensaje inicial es requerido'); return }
    if (!activeChannels.includes(channel)) {
      setError(`No hay conexión activa para ${channel}`)
      return
    }

    setError('')

    // Usamos contactId=0 como placeholder; el backend crea el SocialContact automáticamente
    sendMessage(
      { contactId: 0, req: { channel, to: trimPhone, type: 'text', text: trimMsg } },
      {
        onSuccess: () => {
          onCreated({
            contactId: 0, // will be refreshed via invalidation
            channel,
            externalId: trimPhone,
            name: search || trimPhone,
          })
          setPhone('')
          setMessage('')
          setSearch('')
          onClose()
        },
        onError: () => setError('Error al enviar el mensaje. Verifica la conexión.'),
      }
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Nueva conversación">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Canal */}
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Canal</label>
          <select
            value={channel}
            onChange={e => setChannel(e.target.value as Channel)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {CHANNEL_OPTIONS.map(o => (
              <option key={o.value} value={o.value} disabled={!activeChannels.includes(o.value)}>
                {o.label}{!activeChannels.includes(o.value) ? ' (sin conexión)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Buscar contacto CRM (opcional) */}
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Buscar contacto CRM <span className="font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre..."
              className="w-full rounded-md border border-input bg-background py-2 pl-8 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          {contacts.length > 0 && search && (
            <div className="mt-1 max-h-32 overflow-y-auto rounded-md border border-border bg-background shadow-sm">
              {contacts.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectContact(c.phone ?? '', c.fullName)}
                  className="flex w-full flex-col px-3 py-2 text-left text-xs hover:bg-accent"
                >
                  <span className="font-medium">{c.fullName}</span>
                  {c.phone && <span className="text-muted-foreground">{c.phone}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Teléfono / ID externo */}
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            {channel === 'WHATSAPP' || channel === 'TELEGRAM' ? 'Teléfono' : 'ID de usuario'}
            <span className="text-destructive"> *</span>
          </label>
          <input
            type="text"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder={channel === 'WHATSAPP' ? '+521234567890' : 'ID del destinatario'}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Mensaje inicial */}
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Mensaje inicial <span className="text-destructive">*</span>
          </label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Hola, me pongo en contacto por..."
            rows={3}
            className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Iniciar conversación
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
          >
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  )
}
