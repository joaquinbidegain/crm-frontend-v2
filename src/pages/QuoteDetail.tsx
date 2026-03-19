import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Edit } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useQuote, useUpdateQuote, useUpdateQuoteStatus, useDeleteQuote } from "@/features/inventory/hooks/useInventory"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { QuoteForm } from "@/features/inventory/components/QuoteForm"
import type { QuoteRequest, QuoteStatus } from "@/types/quote"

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

const NEXT_ACTIONS: Record<QuoteStatus, { status: QuoteStatus; label: string; variant: string }[]> = {
  DRAFT: [
    { status: "SENT", label: "Marcar como enviada", variant: "border border-primary text-primary hover:bg-primary/10" },
    { status: "EXPIRED", label: "Marcar como vencida", variant: "border border-border hover:bg-accent" },
  ],
  SENT: [
    { status: "ACCEPTED", label: "Aceptar cotización", variant: "bg-green-600 text-white hover:bg-green-700" },
    { status: "REJECTED", label: "Rechazar", variant: "border border-destructive text-destructive hover:bg-destructive/10" },
    { status: "EXPIRED", label: "Marcar como vencida", variant: "border border-border hover:bg-accent" },
  ],
  ACCEPTED: [],
  REJECTED: [],
  EXPIRED: [],
}

export function QuoteDetail() {
  const { id } = useParams<{ id: string }>()
  const quoteId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const { data: quote, isLoading, error, refetch } = useQuote(quoteId)
  const updateQuote = useUpdateQuote()
  const updateStatus = useUpdateQuoteStatus()
  const deleteQuote = useDeleteQuote()

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
  if (error || !quote) return <ErrorMessage message="No se pudo cargar la cotización." onRetry={() => refetch()} />

  const handleUpdate = (data: QuoteRequest) => {
    updateQuote.mutate({ id: quoteId, data }, { onSuccess: () => setShowEdit(false) })
  }

  const handleStatusChange = (status: QuoteStatus) => {
    updateStatus.mutate({ id: quoteId, status })
  }

  const handleDelete = () => {
    deleteQuote.mutate(quoteId, { onSuccess: () => navigate("/quotes") })
  }

  const actions = NEXT_ACTIONS[quote.status] ?? []

  return (
    <div>
      <Link
        to="/quotes"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Cotizaciones
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{quote.quoteNumber}</h1>
            <Badge variant={STATUS_VARIANTS[quote.status]}>{STATUS_LABELS[quote.status]}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Creada {format(new Date(quote.createdAt), "dd MMM yyyy", { locale: es })}
            {quote.createdBy && ` por ${quote.createdBy.fullName}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions.map(a => (
            <button
              key={a.status}
              onClick={() => handleStatusChange(a.status)}
              disabled={updateStatus.isPending}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors disabled:opacity-50 ${a.variant}`}
            >
              {a.label}
            </button>
          ))}
          {quote.status === "DRAFT" && (
            <>
              <button
                onClick={() => setShowEdit(true)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
              >
                <Edit className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                onClick={() => setShowDelete(true)}
                className="rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
              >
                Eliminar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {quote.contact && (
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Contacto</p>
            <Link to={`/contacts/${quote.contact.id}`} className="text-sm font-medium text-primary hover:underline">
              {quote.contact.fullName}
            </Link>
          </div>
        )}
        {quote.opportunity && (
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Oportunidad</p>
            <Link to={`/opportunities/${quote.opportunity.id}`} className="text-sm font-medium text-primary hover:underline">
              {quote.opportunity.title}
            </Link>
          </div>
        )}
        {quote.validUntil && (
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Válida hasta</p>
            <p className="text-sm font-medium">
              {format(new Date(quote.validUntil), "dd MMM yyyy", { locale: es })}
            </p>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Producto</th>
                <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Cant.</th>
                <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Precio unit.</th>
                <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Dto. %</th>
                <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {quote.items.map(item => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{item.catalogItem.name}</p>
                    {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-center">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">
                    {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(item.unitPrice)}
                  </td>
                  <td className="px-4 py-3 text-center text-muted-foreground">
                    {item.discount > 0 ? `${item.discount}%` : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-border bg-muted/30">
              <tr>
                <td colSpan={4} className="px-4 py-3 text-right font-semibold">Total</td>
                <td className="px-4 py-3 text-right text-lg font-bold">
                  {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(quote.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {quote.notes && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          <p className="mb-1 text-xs font-medium text-muted-foreground">Notas</p>
          <p className="text-sm">{quote.notes}</p>
        </div>
      )}

      {/* Modals */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar cotización">
        <QuoteForm
          defaultValues={{
            contactId: quote.contact?.id,
            opportunityId: quote.opportunity?.id,
            validUntil: quote.validUntil,
            notes: quote.notes,
            items: quote.items.map(i => ({
              catalogItemId: i.catalogItem.id,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              discount: i.discount,
              description: i.description,
            })),
          }}
          onSubmit={handleUpdate}
          isLoading={updateQuote.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={open => !open && setShowDelete(false)}
        title="Eliminar cotización"
        description={`¿Eliminar la cotización ${quote.quoteNumber}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
