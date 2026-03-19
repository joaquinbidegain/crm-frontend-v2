import { useState, useRef, type KeyboardEvent } from 'react'
import { Send, Paperclip, X, LayoutTemplate } from 'lucide-react'
import { useSendMessage, useCannedResponses, useSendTemplate, useTemplates } from '../hooks/useWhatsApp'
import { useDebounce } from '@/hooks/useDebounce'
import type { Channel } from '../types'

interface Props {
  contactId: number
  channel: Channel
  externalId: string
}

type MediaType = 'image' | 'document' | 'audio' | 'video'

interface MediaAttachment {
  type: MediaType
  url: string
  caption: string
}

const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  image: 'Imagen',
  document: 'Documento',
  audio: 'Audio',
  video: 'Video',
}

export function MessageInput({ contactId, channel, externalId }: Props) {
  const [text, setText] = useState('')
  const [showMedia, setShowMedia] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [media, setMedia] = useState<MediaAttachment>({ type: 'image', url: '', caption: '' })
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { mutate: sendMessage, isPending } = useSendMessage()
  const { mutate: sendTemplate, isPending: isSendingTemplate } = useSendTemplate()

  // Detectar si el texto empieza con "/" para autocomplete de canned responses
  const cannedQuery = text.startsWith('/') ? text.slice(1) : undefined
  const debouncedQuery = useDebounce(cannedQuery, 200)
  const { data: cannedResponses = [] } = useCannedResponses(debouncedQuery)
  const showCanned = text.startsWith('/') && cannedResponses.length > 0

  // Templates
  const { data: templates = [] } = useTemplates(channel)

  function insertCanned(content: string) {
    setText(content)
    setShowTemplates(false)
    textareaRef.current?.focus()
  }

  function handleSendText() {
    const trimmed = text.trim()
    if (!trimmed || isPending) return
    sendMessage(
      { contactId, req: { channel, to: externalId, type: 'text', text: trimmed } },
      { onSuccess: () => setText('') }
    )
  }

  function handleSendMedia() {
    if (!media.url.trim() || isPending) return
    sendMessage(
      {
        contactId,
        req: {
          channel,
          to: externalId,
          type: media.type,
          mediaUrl: media.url.trim(),
          caption: media.caption.trim() || undefined,
        },
      },
      { onSuccess: () => { setMedia({ type: 'image', url: '', caption: '' }); setShowMedia(false) } }
    )
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendText()
    }
  }

  if (showTemplates) {
    return (
      <div className="border-t border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Plantillas de mensaje</span>
          <button onClick={() => setShowTemplates(false)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        {templates.length === 0 ? (
          <p className="py-3 text-center text-xs text-muted-foreground">
            No hay plantillas configuradas para este canal.
          </p>
        ) : (
          <div className="max-h-48 overflow-y-auto space-y-1">
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  sendTemplate(
                    { contactId, req: { channel, to: externalId, templateId: t.id, variables: [] } },
                    { onSuccess: () => setShowTemplates(false) }
                  )
                }}
                disabled={isSendingTemplate}
                className="flex w-full flex-col rounded-md border border-border px-3 py-2 text-left transition-colors hover:bg-accent disabled:opacity-50"
              >
                <span className="text-xs font-medium">{t.name}</span>
                <span className="text-xs text-muted-foreground line-clamp-2">{t.content}</span>
                {t.variableCount > 0 && (
                  <span className="mt-0.5 text-[10px] text-primary">{t.variableCount} variable{t.variableCount > 1 ? 's' : ''}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (showMedia) {
    return (
      <div className="border-t border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Adjuntar media</span>
          <button onClick={() => setShowMedia(false)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <select
            value={media.type}
            onChange={e => setMedia(prev => ({ ...prev, type: e.target.value as MediaType }))}
            className="rounded-md border border-input bg-background px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {(Object.keys(MEDIA_TYPE_LABELS) as MediaType[]).map(t => (
              <option key={t} value={t}>{MEDIA_TYPE_LABELS[t]}</option>
            ))}
          </select>
          <input
            type="url"
            value={media.url}
            onChange={e => setMedia(prev => ({ ...prev, url: e.target.value }))}
            placeholder="URL pública del archivo..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        {(media.type === 'image' || media.type === 'document' || media.type === 'video') && (
          <input
            type="text"
            value={media.caption}
            onChange={e => setMedia(prev => ({ ...prev, caption: e.target.value }))}
            placeholder="Caption (opcional)..."
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        )}
        <div className="flex justify-end">
          <button
            onClick={handleSendMedia}
            disabled={!media.url.trim() || isPending}
            className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Enviar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex flex-col border-t border-border">
      {/* Autocomplete de respuestas rápidas */}
      {showCanned && (
        <div className="absolute bottom-full left-0 right-0 z-10 rounded-t-md border border-border bg-background shadow-md">
          <p className="border-b border-border px-3 py-1.5 text-[10px] font-medium text-muted-foreground uppercase">
            Respuestas rápidas
          </p>
          {cannedResponses.map(cr => (
            <button
              key={cr.id}
              onMouseDown={e => { e.preventDefault(); insertCanned(cr.content) }}
              className="flex w-full flex-col px-3 py-2 text-left hover:bg-accent"
            >
              <span className="text-xs font-medium text-primary">/{cr.shortcut}</span>
              <span className="text-xs text-muted-foreground truncate">{cr.title}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 p-3">
        <button
          onClick={() => { setShowMedia(true); setShowTemplates(false) }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Adjuntar media"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <button
          onClick={() => { setShowTemplates(true); setShowMedia(false) }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Plantillas de mensaje"
        >
          <LayoutTemplate className="h-4 w-4" />
        </button>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje o / para respuestas rápidas..."
          rows={1}
          className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          style={{ maxHeight: '120px', overflowY: 'auto' }}
          disabled={isPending}
        />
        <button
          onClick={handleSendText}
          disabled={!text.trim() || isPending}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
