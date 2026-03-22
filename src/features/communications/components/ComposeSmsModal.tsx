import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { useSendSms } from "../hooks/useCommunications"
import type { SendSmsRequest } from "@/types/communications"

const MAX_CHARS = 160

interface Props {
  open: boolean
  onClose: () => void
  entityType: string
  entityId: number
  defaultTo?: string
}

export function ComposeSmsModal({ open, onClose, entityType, entityId, defaultTo = "" }: Props) {
  const sendSms = useSendSms(entityType, entityId)
  const [form, setForm] = useState<SendSmsRequest>({
    toNumber: defaultTo,
    body: "",
    relatedEntityType: entityType,
    relatedEntityId: entityId,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendSms.mutate(form, { onSuccess: onClose })
  }

  const charsLeft = MAX_CHARS - form.body.length

  return (
    <Modal open={open} onClose={onClose} title="Nuevo SMS">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Número de teléfono *</label>
          <input
            type="tel"
            required
            placeholder="+598 9X XXX XXX"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.toNumber}
            onChange={e => setForm(prev => ({ ...prev, toNumber: e.target.value }))}
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-medium">Mensaje *</label>
            <span className={`text-xs ${charsLeft < 20 ? "text-destructive" : "text-muted-foreground"}`}>
              {charsLeft} caracteres restantes
            </span>
          </div>
          <textarea
            rows={4}
            required
            maxLength={MAX_CHARS}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.body}
            onChange={e => setForm(prev => ({ ...prev, body: e.target.value }))}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={sendSms.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {sendSms.isPending ? "Enviando…" : "Enviar SMS"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
