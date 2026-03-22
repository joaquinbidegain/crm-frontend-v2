import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { useSendEmail } from "../hooks/useCommunications"
import type { SendEmailRequest } from "@/types/communications"

interface Props {
  open: boolean
  onClose: () => void
  entityType: string
  entityId: number
  defaultTo?: string
  defaultSubject?: string
}

export function ComposeEmailModal({ open, onClose, entityType, entityId, defaultTo = "", defaultSubject = "" }: Props) {
  const sendEmail = useSendEmail(entityType, entityId)
  const [form, setForm] = useState<SendEmailRequest>({
    toAddress: defaultTo,
    subject: defaultSubject,
    bodyText: "",
    relatedEntityType: entityType,
    relatedEntityId: entityId,
  })

  const set = (k: keyof SendEmailRequest, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendEmail.mutate(form, { onSuccess: onClose })
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo email">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Para *</label>
          <input
            type="email"
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.toAddress}
            onChange={e => set("toAddress", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">CC</label>
          <input
            type="email"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.ccAddress ?? ""}
            onChange={e => set("ccAddress", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Asunto *</label>
          <input
            type="text"
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.subject}
            onChange={e => set("subject", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Mensaje *</label>
          <textarea
            rows={6}
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.bodyText}
            onChange={e => set("bodyText", e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={sendEmail.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {sendEmail.isPending ? "Enviando…" : "Enviar"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
