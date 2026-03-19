import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useQuotes, useCreateQuote, useDeleteQuote } from "@/features/inventory/hooks/useInventory"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { QuoteForm } from "@/features/inventory/components/QuoteForm"
import type { QuoteStatus } from "@/types/quote"

const STATUS_LABELS: Record<QuoteStatus, string> = {
  DRAFT: "Borrador",
  SENT: "Enviada",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
  EXPIRED: "Vencida",
}

const STATUS_VARIANTS: Record<QuoteStatus, "muted" | "primary" | "success" | "danger" | "warning"> = {
  DRAFT: "muted",
  SENT: "primary",
  ACCEPTED: "success",
  REJECTED: "danger",
  EXPIRED: "warning",
}

const STATUS_FILTERS: { value: QuoteStatus | undefined; label: string }[] = [
  { value: undefined, label: "Todas" },
  { value: "DRAFT", label: "Borrador" },
  { value: "SENT", label: "Enviadas" },
  { value: "ACCEPTED", label: "Aceptadas" },
  { value: "REJECTED", label: "Rechazadas" },
  { value: "EXPIRED", label: "Vencidas" },
]

export function Quotes() {
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | undefined>()
  const [search, setSearch] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const { data, isLoading } = useQuotes({
    status: statusFilter,
    search: search || undefined,
    size: 30,
  })
  const quotes = data?.content ?? []

  const createQuote = useCreateQuote()
  const deleteQuote = useDeleteQuote()

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cotizaciones</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-3.5 w-3.5" />
          Nueva cotización
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex gap-1">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.label}
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                statusFilter === f.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border hover:bg-accent"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Buscar por número..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="ml-auto w-48 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><LoadingSpinner /></div>
      ) : quotes.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No hay cotizaciones.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Número</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Contacto / Oportunidad</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Estado</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Total</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Válida hasta</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Creada</th>
                <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {quotes.map(q => (
                <tr key={q.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link to={`/quotes/${q.id}`} className="font-medium text-primary hover:underline">
                      {q.quoteNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {q.contact ? (
                      <Link to={`/contacts/${q.contact.id}`} className="text-primary hover:underline">
                        {q.contact.fullName}
                      </Link>
                    ) : q.opportunity ? (
                      <Link to={`/opportunities/${q.opportunity.id}`} className="text-primary hover:underline">
                        {q.opportunity.title}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANTS[q.status]}>{STATUS_LABELS[q.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(q.total)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {q.validUntil
                      ? format(new Date(q.validUntil), "dd MMM yyyy", { locale: es })
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {format(new Date(q.createdAt), "dd MMM yyyy", { locale: es })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/quotes/${q.id}`} className="mr-2 text-xs text-primary hover:underline">
                      Ver
                    </Link>
                    {q.status === "DRAFT" && (
                      <button
                        onClick={() => setDeleteId(q.id)}
                        className="text-xs text-destructive hover:underline"
                      >
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva cotización">
        <QuoteForm
          onSubmit={data => createQuote.mutate(data, { onSuccess: () => setShowCreate(false) })}
          isLoading={createQuote.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={open => !open && setDeleteId(null)}
        title="Eliminar cotización"
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={() => deleteQuote.mutate(deleteId!, { onSuccess: () => setDeleteId(null) })}
      />
    </div>
  )
}
