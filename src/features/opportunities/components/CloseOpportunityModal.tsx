import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { useCloseOpportunity } from "@/features/opportunities/hooks/useOpportunities"
import type { OpportunityResponse } from "@/types/opportunity"

interface CloseOpportunityModalProps {
  open: boolean
  onClose: () => void
  opportunity: OpportunityResponse | null
}

function todayString() {
  return new Date().toISOString().split("T")[0]
}

export function CloseOpportunityModal({ open, onClose, opportunity }: CloseOpportunityModalProps) {
  const [won, setWon] = useState(true)
  const [actualCloseDate, setActualCloseDate] = useState(todayString)
  const [lostReason, setLostReason] = useState("")

  const closeOpp = useCloseOpportunity()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!opportunity) return
    closeOpp.mutate(
      { id: opportunity.id, won, actualCloseDate, lostReason: !won ? lostReason : undefined },
      { onSuccess: () => onClose() }
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Cerrar oportunidad">
      {opportunity && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Cerrando: <span className="font-medium text-foreground">{opportunity.title}</span>
          </p>

          {/* Won / Lost radio */}
          <div>
            <p className="mb-2 text-sm font-medium">Resultado</p>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="result"
                  checked={won}
                  onChange={() => setWon(true)}
                  className="accent-primary"
                />
                <span className="text-sm text-green-600 font-medium">Ganada</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="result"
                  checked={!won}
                  onChange={() => setWon(false)}
                  className="accent-primary"
                />
                <span className="text-sm text-destructive font-medium">Perdida</span>
              </label>
            </div>
          </div>

          {/* Actual close date */}
          <div>
            <label className="mb-1 block text-sm font-medium">Fecha de cierre real</label>
            <input
              type="date"
              value={actualCloseDate}
              onChange={(e) => setActualCloseDate(e.target.value)}
              required
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Lost reason — only when won=false */}
          {!won && (
            <div>
              <label className="mb-1 block text-sm font-medium">Motivo de pérdida</label>
              <textarea
                value={lostReason}
                onChange={(e) => setLostReason(e.target.value)}
                rows={2}
                placeholder="Precio, competencia, timing…"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={closeOpp.isPending}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {closeOpp.isPending ? "Cerrando…" : "Confirmar cierre"}
          </button>
        </form>
      )}
    </Modal>
  )
}
