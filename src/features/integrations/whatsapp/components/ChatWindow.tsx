import { useEffect, useRef } from 'react'
import { Loader2, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMessages } from '../hooks/useWhatsApp'
import type { MessageDTO } from '../types'

interface Props {
  contactId: number
}

function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function StatusTicks({ status }: { status: string }) {
  if (status === 'read') {
    return <span className="ml-1 text-blue-300">✓✓</span>
  }
  if (status === 'delivered') {
    return <span className="ml-1 opacity-70">✓✓</span>
  }
  if (status === 'failed') {
    return <span className="ml-1 text-red-300">✗</span>
  }
  return <span className="ml-1 opacity-50">✓</span>
}

function MediaPreview({ msg }: { msg: MessageDTO }) {
  if (!msg.mediaUrl) return null
  if (msg.type === 'image') {
    return (
      <img
        src={msg.mediaUrl}
        alt={msg.content ?? 'imagen'}
        className="mb-1 max-h-48 rounded-md object-cover"
      />
    )
  }
  return (
    <a
      href={msg.mediaUrl}
      target="_blank"
      rel="noreferrer"
      className="mb-1 flex items-center gap-1 text-xs underline opacity-80"
    >
      📎 {msg.content ?? msg.type}
    </a>
  )
}

export function ChatWindow({ contactId }: Props) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useMessages(contactId)
  const bottomRef = useRef<HTMLDivElement>(null)
  const isFirstLoad = useRef(true)

  // Todos los mensajes ordenados ascendente para mostrar en chat
  const allMessages: MessageDTO[] = (data?.pages ?? [])
    .flatMap(p => p.content)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  useEffect(() => {
    if (isFirstLoad.current && allMessages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'auto' })
      isFirstLoad.current = false
    }
  }, [allMessages.length])

  // Reset flag when contactId changes
  useEffect(() => {
    isFirstLoad.current = true
  }, [contactId])

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {/* Cargar mensajes anteriores */}
      {hasNextPage && (
        <div className="flex justify-center pb-2">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent disabled:opacity-50"
          >
            {isFetchingNextPage
              ? <Loader2 className="h-3 w-3 animate-spin" />
              : <ChevronUp className="h-3 w-3" />
            }
            Mensajes anteriores
          </button>
        </div>
      )}

      {allMessages.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">Sin mensajes aún</p>
      )}

      {allMessages.map(msg => (
        <div
          key={msg.id}
          className={cn('flex', msg.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start')}
        >
          <div className={cn(
            'max-w-[70%] rounded-lg px-3 py-2 text-sm',
            msg.direction === 'OUTBOUND'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-foreground'
          )}>
            <MediaPreview msg={msg} />
            {msg.content && (
              <p className="whitespace-pre-wrap break-words">{msg.content}</p>
            )}
            <p className={cn(
              'mt-1 text-right text-[10px]',
              msg.direction === 'OUTBOUND' ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}>
              {formatTime(msg.timestamp)}
              {msg.direction === 'OUTBOUND' && <StatusTicks status={msg.status} />}
            </p>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
