import { useState } from "react"
import * as Tabs from "@radix-ui/react-tabs"
import { Plus, Building2, RefreshCw, CheckCircle2, XCircle, Clock, AlertCircle, HelpCircle, FileText, Pencil, Trash2 } from "lucide-react"
import { useFinancingRequests, useFinanciers, useCreateFinancier, useUpdateFinancier, useDeleteFinancier, useUpdateFinancingStatus, useDeleteFinancingRequest } from "@/features/financing/hooks/useFinancing"
import type { FinancingRequestResponse, FinancierResponse, FinancingStatus, FinancierType } from "@/types/financing"
import * as Dialog from "@radix-ui/react-dialog"

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<FinancingStatus, { label: string; color: string; icon: React.ReactNode }> = {
  DRAFT:                  { label: "Borrador",       color: "bg-gray-100 text-gray-600",    icon: <FileText className="h-3 w-3" /> },
  SUBMITTED:              { label: "Enviada",         color: "bg-blue-100 text-blue-700",    icon: <RefreshCw className="h-3 w-3" /> },
  IN_REVIEW:              { label: "En revisión",     color: "bg-yellow-100 text-yellow-700",icon: <Clock className="h-3 w-3" /> },
  APPROVED:               { label: "Aprobada",        color: "bg-green-100 text-green-700",  icon: <CheckCircle2 className="h-3 w-3" /> },
  CONDITIONALLY_APPROVED: { label: "Ap. condicional", color: "bg-teal-100 text-teal-700",    icon: <AlertCircle className="h-3 w-3" /> },
  REJECTED:               { label: "Rechazada",       color: "bg-red-100 text-red-700",      icon: <XCircle className="h-3 w-3" /> },
  CANCELLED:              { label: "Cancelada",       color: "bg-gray-100 text-gray-400",    icon: <XCircle className="h-3 w-3" /> },
}

const STATUS_TABS: { value: FinancingStatus | "ALL"; label: string }[] = [
  { value: "ALL",       label: "Todas" },
  { value: "DRAFT",     label: "Borrador" },
  { value: "SUBMITTED", label: "Enviadas" },
  { value: "IN_REVIEW", label: "En revisión" },
  { value: "APPROVED",  label: "Aprobadas" },
  { value: "CONDITIONALLY_APPROVED", label: "Condicionales" },
  { value: "REJECTED",  label: "Rechazadas" },
]

const FINANCIER_TYPE_LABEL: Record<FinancierType, string> = {
  BANK: "Banco",
  IN_HOUSE: "Financiamiento propio",
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function Financing() {
  const [tab, setTab] = useState<"requests" | "financiers">("requests")

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Financiamiento</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gestión de solicitudes de financiamiento y catálogo de financiadores
        </p>
      </div>

      <Tabs.Root value={tab} onValueChange={v => setTab(v as typeof tab)}>
        <Tabs.List className="flex gap-1 border-b border-border">
          {[
            { value: "requests",   label: "Solicitudes" },
            { value: "financiers", label: "Financiadores" },
          ].map(t => (
            <Tabs.Trigger
              key={t.value}
              value={t.value}
              className="px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              {t.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="requests" className="mt-4">
          <RequestsTab />
        </Tabs.Content>

        <Tabs.Content value="financiers" className="mt-4">
          <FinanciersTab />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  )
}

// ── Requests tab ──────────────────────────────────────────────────────────────

function RequestsTab() {
  const [statusFilter, setStatusFilter] = useState<FinancingStatus | "ALL">("ALL")
  const [financierFilter, setFinancierFilter] = useState<number | undefined>()
  const [updateTarget, setUpdateTarget] = useState<FinancingRequestResponse | null>(null)

  const { data: financiers = [] } = useFinanciers()
  const { data, isLoading } = useFinancingRequests({
    status: statusFilter === "ALL" ? undefined : statusFilter,
    financierId: financierFilter,
  })
  const deleteReq = useDeleteFinancingRequest()
  const requests = data?.content ?? []

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter chips */}
        <div className="flex flex-wrap gap-1">
          {STATUS_TABS.map(s => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                statusFilter === s.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Financier filter */}
        <select
          value={financierFilter ?? ""}
          onChange={e => setFinancierFilter(e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Todos los financiadores</option>
          {financiers.map(f => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="py-10 text-center text-sm text-muted-foreground">Cargando...</div>
      ) : requests.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          No hay solicitudes para los filtros seleccionados.
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Vehículo</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Financiador</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-left">Vendedor</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requests.map(r => {
                const st = STATUS_CONFIG[r.status]
                return (
                  <tr key={r.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">
                      {r.vehicle.make} {r.vehicle.model}
                      {r.vehicle.year && <span className="text-muted-foreground font-normal"> {r.vehicle.year}</span>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.contact.firstName} {r.contact.lastName}
                    </td>
                    <td className="px-4 py-3">{r.financier.name}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      ${r.requestedAmount.toLocaleString("es-UY")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${st.color}`}>
                        {st.icon} {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {r.assignedTo?.fullName ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setUpdateTarget(r)}
                          className="text-muted-foreground hover:text-foreground"
                          title="Actualizar estado"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {(r.status === "DRAFT" || r.status === "CANCELLED") && (
                          <button
                            onClick={() => { if (confirm("¿Eliminar esta solicitud?")) deleteReq.mutate(r.id) }}
                            className="text-muted-foreground hover:text-destructive"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {updateTarget && (
        <UpdateStatusModal
          request={updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      )}
    </div>
  )
}

// ── Financiers tab ────────────────────────────────────────────────────────────

function FinanciersTab() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<FinancierResponse | null>(null)
  const { data: financiers = [], isLoading } = useFinanciers(false)
  const deleteF = useDeleteFinancier()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Agregar financiador
        </button>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-sm text-muted-foreground">Cargando...</div>
      ) : financiers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          No hay financiadores configurados. Agregá el primero.
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Email de contacto</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {financiers.map(f => (
                <tr key={f.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    {f.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {FINANCIER_TYPE_LABEL[f.type]}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {f.contactEmail ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      f.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      {f.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditing(f)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => { if (confirm(`¿Desactivar ${f.name}?`)) deleteF.mutate(f.id) }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(showForm || editing) && (
        <FinancierModal
          financier={editing}
          onClose={() => { setShowForm(false); setEditing(null) }}
        />
      )}
    </div>
  )
}

// ── Financier modal ───────────────────────────────────────────────────────────

function FinancierModal({ financier, onClose }: { financier: FinancierResponse | null; onClose: () => void }) {
  const isEdit = !!financier
  const create = useCreateFinancier()
  const update = useUpdateFinancier()

  const [name, setName]               = useState(financier?.name ?? "")
  const [type, setType]               = useState<FinancierType>(financier?.type ?? "BANK")
  const [contactEmail, setEmail]      = useState(financier?.contactEmail ?? "")
  const [notes, setNotes]             = useState(financier?.notes ?? "")
  const [active, setActive]           = useState(financier?.active ?? true)

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const req = { name, type, contactEmail: contactEmail || undefined, notes: notes || undefined, active }
    if (isEdit) {
      update.mutate({ id: financier.id, req }, { onSuccess: onClose })
    } else {
      create.mutate(req, { onSuccess: onClose })
    }
  }

  const isPending = create.isPending || update.isPending

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
          <Dialog.Title className="text-base font-semibold mb-4">
            {isEdit ? "Editar financiador" : "Nuevo financiador"}
          </Dialog.Title>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Nombre *</label>
              <input value={name} onChange={e => setName(e.target.value)} className={inputCls} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Tipo *</label>
              <select value={type} onChange={e => setType(e.target.value as FinancierType)} className={inputCls}>
                <option value="BANK">Banco</option>
                <option value="IN_HOUSE">Financiamiento propio</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email de contacto</label>
              <input type="email" value={contactEmail} onChange={e => setEmail(e.target.value)} className={inputCls} placeholder="autos@banco.com" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Notas internas</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} className={inputCls} />
            </div>
            {isEdit && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
                Activo
              </label>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-muted">Cancelar</button>
              <button type="submit" disabled={isPending || !name.trim()} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                {isPending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ── Update status modal ───────────────────────────────────────────────────────

const NEXT_STATUSES: Record<FinancingStatus, FinancingStatus[]> = {
  DRAFT:                  ["SUBMITTED", "CANCELLED"],
  SUBMITTED:              ["IN_REVIEW", "APPROVED", "CONDITIONALLY_APPROVED", "REJECTED", "CANCELLED"],
  IN_REVIEW:              ["APPROVED", "CONDITIONALLY_APPROVED", "REJECTED", "CANCELLED"],
  CONDITIONALLY_APPROVED: ["APPROVED", "REJECTED", "CANCELLED"],
  APPROVED:               [],
  REJECTED:               [],
  CANCELLED:              [],
}

const RESOLUTION_STATUSES = new Set<FinancingStatus>(["APPROVED", "CONDITIONALLY_APPROVED"])

function UpdateStatusModal({ request, onClose }: { request: FinancingRequestResponse; onClose: () => void }) {
  const update = useUpdateFinancingStatus()
  const nextOptions = NEXT_STATUSES[request.status]

  const [status, setStatus]             = useState<FinancingStatus>(nextOptions[0] ?? request.status)
  const [approvedAmount, setApproved]   = useState("")
  const [interestRate, setRate]         = useState("")
  const [monthlyPayment, setMonthly]    = useState("")
  const [financierNotes, setFNotes]     = useState("")

  const showResolutionFields = RESOLUTION_STATUSES.has(status)
  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    update.mutate({
      id: request.id,
      req: {
        status,
        approvedAmount: approvedAmount ? Number(approvedAmount) : undefined,
        interestRate: interestRate ? Number(interestRate) : undefined,
        monthlyPayment: monthlyPayment ? Number(monthlyPayment) : undefined,
        financierNotes: financierNotes || undefined,
      },
    }, { onSuccess: onClose })
  }

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
          <Dialog.Title className="text-base font-semibold mb-1">Actualizar estado</Dialog.Title>
          <p className="text-sm text-muted-foreground mb-4">
            {request.vehicle.make} {request.vehicle.model} · {request.financier.name}
          </p>

          {nextOptions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Esta solicitud ya está en estado final y no puede modificarse.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Nuevo estado *</label>
                <select value={status} onChange={e => setStatus(e.target.value as FinancingStatus)} className={inputCls}>
                  {nextOptions.map(s => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
              </div>

              {showResolutionFields && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium">Monto aprobado</label>
                      <input type="number" value={approvedAmount} onChange={e => setApproved(e.target.value)} className={inputCls} placeholder="0" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium">Tasa anual (%)</label>
                      <input type="number" step="0.01" value={interestRate} onChange={e => setRate(e.target.value)} className={inputCls} placeholder="0.00" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Cuota mensual</label>
                    <input type="number" value={monthlyPayment} onChange={e => setMonthly(e.target.value)} className={inputCls} placeholder="0" />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium">Observaciones del financiador</label>
                <textarea value={financierNotes} onChange={e => setFNotes(e.target.value)} rows={3} className={inputCls} placeholder="Condiciones, documentación adicional requerida..." />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-muted">Cancelar</button>
                <button type="submit" disabled={update.isPending} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                  {update.isPending ? "Guardando..." : "Confirmar"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
