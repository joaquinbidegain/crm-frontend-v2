import { useState } from 'react'
import { Search, Link, Loader2, UserCheck } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useContacts } from '@/features/contacts/hooks/useContacts'
import { useLinkContact, useUnlinkContact } from '../hooks/useWhatsApp'
import { useDebounce } from '@/hooks/useDebounce'
import type { ConversationDTO } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  conversation: ConversationDTO
}

export function LinkContactModal({ open, onClose, conversation }: Props) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading } = useContacts({ search: debouncedSearch || undefined, size: 10 })
  const contacts = data?.content ?? []

  const { mutate: linkContact, isPending: isLinking } = useLinkContact()
  const { mutate: unlinkContact, isPending: isUnlinking } = useUnlinkContact()

  function handleLink(crmContactId: number) {
    linkContact(
      { socialContactId: conversation.contactId, crmContactId },
      { onSuccess: onClose }
    )
  }

  function handleUnlink() {
    unlinkContact(conversation.contactId, { onSuccess: onClose })
  }

  return (
    <Modal open={open} onClose={onClose} title="Vincular con contacto CRM">
      <div className="space-y-4">
        {conversation.crmContactId && (
          <div className="flex items-center justify-between rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-3 py-2">
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
              <UserCheck className="h-4 w-4" />
              Vinculado al contacto #{conversation.crmContactId}
            </div>
            <button
              onClick={handleUnlink}
              disabled={isUnlinking}
              className="flex items-center gap-1 text-xs text-destructive hover:underline disabled:opacity-50"
            >
              {isUnlinking && <Loader2 className="h-3 w-3 animate-spin" />}
              Desvincular
            </button>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full rounded-md border border-input bg-background py-2 pl-8 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="max-h-64 overflow-y-auto space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : contacts.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              {search ? 'Sin resultados' : 'Escribe para buscar contactos'}
            </p>
          ) : (
            contacts.map(contact => (
              <button
                key={contact.id}
                onClick={() => handleLink(contact.id)}
                disabled={isLinking || conversation.crmContactId === contact.id}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors hover:bg-accent disabled:opacity-60"
              >
                <div>
                  <p className="text-sm font-medium">{contact.fullName}</p>
                  <p className="text-xs text-muted-foreground">{contact.email}</p>
                  {contact.companyName && (
                    <p className="text-xs text-muted-foreground">{contact.companyName}</p>
                  )}
                </div>
                {conversation.crmContactId === contact.id ? (
                  <UserCheck className="h-4 w-4 text-green-500" />
                ) : (
                  <Link className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
