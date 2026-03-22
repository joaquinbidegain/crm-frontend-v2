import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Edit, Share2, Plus, FileText, Download } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useVehicle,
  useUpdateVehicle,
  useDeleteVehicle,
  useChangeVehicleStatus,
  useVehicleReservations,
  useCreateReservation,
  useCancelReservation,
  useVehiclePublications,
} from "@/features/vehicles/hooks/useVehicles"
import {
  useFinancingRequestsByVehicle,
  useCreateFinancingRequest,
  useUpdateFinancingStatus,
  useDeleteFinancingRequest,
  useFinanciers,
} from "@/features/financing/hooks/useFinancing"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { VehicleForm } from "@/features/vehicles/components/VehicleForm"
import { VehicleReservationForm } from "@/features/vehicles/components/VehicleReservationForm"
import { PublishModal } from "@/features/vehicles/components/PublishModal"
import { PublicationDetail } from "@/features/vehicles/components/PublicationDetail"
import { VehicleImageGallery } from "@/features/vehicles/components/VehicleImageGallery"
import { SaleModal } from "@/features/vehicles/components/SaleModal"
import { useVehicleSale, useDownloadSalePdf } from "@/features/vehicles/hooks/useVehicleSale"
import type { VehicleStatus, VehicleRequest, VehicleReservationRequest } from "@/types/vehicle"
import type { FinancingCreateRequest, FinancingUpdateStatusRequest, FinancingStatus, FinancingRequestResponse } from "@/types/financing"

const STATUS_LABELS: Record<VehicleStatus, string> = {
  AVAILABLE: "Disponible",
  RESERVED: "Reservado",
  SOLD: "Vendido",
  IN_TRANSIT: "En tránsito",
}

const STATUS_VARIANTS: Record<VehicleStatus, "success" | "warning" | "muted" | "primary"> = {
  AVAILABLE: "success",
  RESERVED: "warning",
  SOLD: "muted",
  IN_TRANSIT: "primary",
}

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Nafta",
  DIESEL: "Diésel",
  ELECTRIC: "Eléctrico",
  HYBRID: "Híbrido",
}

const TRANSMISSION_LABELS: Record<string, string> = {
  MANUAL: "Manual",
  AUTOMATIC: "Automática",
  CVT: "CVT",
}

const STATUS_TRANSITIONS: Record<VehicleStatus, { status: VehicleStatus; label: string; variant: string }[]> = {
  AVAILABLE: [
    { status: "IN_TRANSIT", label: "Marcar en tránsito", variant: "border border-border hover:bg-accent" },
  ],
  RESERVED: [
    { status: "IN_TRANSIT", label: "Marcar en tránsito", variant: "border border-border hover:bg-accent" },
  ],
  IN_TRANSIT: [
    { status: "AVAILABLE", label: "Marcar disponible", variant: "border border-primary text-primary hover:bg-primary/10" },
  ],
  SOLD: [],
}

function InfoCard({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium">{value ?? "—"}</p>
    </div>
  )
}

export function VehicleDetail() {
  const { id } = useParams<{ id: string }>()
  const vehicleId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showReserve, setShowReserve] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [cancelReservationId, setCancelReservationId] = useState<number | null>(null)
  const [showFinancingCreate, setShowFinancingCreate] = useState(false)
  const [financingStatusTarget, setFinancingStatusTarget] = useState<FinancingRequestResponse | null>(null)
  const [financingDeleteId, setFinancingDeleteId] = useState<number | null>(null)
  const [showSaleModal, setShowSaleModal] = useState(false)

  const { data: vehicle, isLoading, error, refetch } = useVehicle(vehicleId)
  const { data: reservations = [] } = useVehicleReservations(vehicleId)
  const { data: publications = [] } = useVehiclePublications(vehicleId)
  const { data: financingRequests = [] } = useFinancingRequestsByVehicle(vehicleId)
  const { data: existingSale } = useVehicleSale(vehicleId, !isLoading && !error)
  const downloadPdf = useDownloadSalePdf(vehicleId)

  const updateVehicle = useUpdateVehicle()
  const deleteVehicle = useDeleteVehicle()
  const changeStatus = useChangeVehicleStatus()
  const createReservation = useCreateReservation()
  const cancelReservation = useCancelReservation()
  const createFinancingRequest = useCreateFinancingRequest()
  const updateFinancingStatus = useUpdateFinancingStatus()
  const deleteFinancingRequest = useDeleteFinancingRequest()

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
  if (error || !vehicle) return <ErrorMessage message="No se pudo cargar el vehículo." onRetry={() => refetch()} />

  const handleUpdate = (data: VehicleRequest) => {
    updateVehicle.mutate({ id: vehicleId, data }, { onSuccess: () => setShowEdit(false) })
  }

  const handleDelete = () => {
    deleteVehicle.mutate(vehicleId, { onSuccess: () => navigate("/vehicles") })
  }

  const handleStatusChange = (status: VehicleStatus) => {
    changeStatus.mutate({ id: vehicleId, status })
  }

  const handleReservation = (data: VehicleReservationRequest) => {
    createReservation.mutate(data, { onSuccess: () => setShowReserve(false) })
  }

  const handleCancelReservation = () => {
    if (cancelReservationId == null) return
    const activeRes = reservations.find(r => r.id === cancelReservationId)
    cancelReservation.mutate(
      { reservationId: cancelReservationId, vehicleId },
      { onSuccess: () => setCancelReservationId(null) }
    )
  }

  const transitions = STATUS_TRANSITIONS[vehicle.vehicleStatus] ?? []
  const activeReservation = reservations.find(r => r.active)

  return (
    <div>
      <Link
        to="/vehicles"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Vehículos
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">
              {vehicle.make} {vehicle.model} {vehicle.version}
            </h1>
            <Badge variant={STATUS_VARIANTS[vehicle.vehicleStatus]}>
              {STATUS_LABELS[vehicle.vehicleStatus]}
            </Badge>
            <Badge variant={vehicle.condition === "NEW" ? "primary" : "muted"}>
              {vehicle.condition === "NEW" ? "Nuevo" : "Usado"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {vehicle.year && `Año ${vehicle.year}`}
            {vehicle.vin && ` · VIN: ${vehicle.vin}`}
            {vehicle.createdByName && ` · Cargado por ${vehicle.createdByName}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {transitions.map(t => (
            <button
              key={t.status}
              onClick={() => handleStatusChange(t.status)}
              disabled={changeStatus.isPending}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors disabled:opacity-50 ${t.variant}`}
            >
              {t.label}
            </button>
          ))}
          {vehicle.vehicleStatus === "AVAILABLE" && (
            <button
              onClick={() => setShowReserve(true)}
              className="rounded-md border border-warning px-3 py-1.5 text-sm text-warning hover:bg-warning/10"
            >
              Reservar
            </button>
          )}
          {vehicle.vehicleStatus !== "SOLD" && (
            <button
              onClick={() => setShowSaleModal(true)}
              className="inline-flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
            >
              <FileText className="h-3.5 w-3.5" />
              Registrar venta
            </button>
          )}
          {vehicle.vehicleStatus === "SOLD" && existingSale && (
            <button
              onClick={() => downloadPdf.mutate(existingSale.saleNumber)}
              disabled={downloadPdf.isPending}
              className="inline-flex items-center gap-1 rounded-md border border-green-600 px-3 py-1.5 text-sm text-green-700 hover:bg-green-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadPdf.isPending ? "Generando…" : `PDF ${existingSale.saleNumber}`}
            </button>
          )}
          <button
            onClick={() => setShowPublish(true)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            <Share2 className="h-3.5 w-3.5" />
            Publicar
          </button>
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
        </div>
      </div>

      {/* Info grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <InfoCard label="Marca" value={vehicle.make} />
        <InfoCard label="Modelo" value={vehicle.model} />
        <InfoCard label="Versión" value={vehicle.version} />
        <InfoCard label="Año" value={vehicle.year} />
        <InfoCard label="Color" value={vehicle.color} />
        <InfoCard
          label="Kilometraje"
          value={vehicle.mileage != null ? `${vehicle.mileage.toLocaleString("es-AR")} km` : undefined}
        />
        <InfoCard
          label="Combustible"
          value={vehicle.fuelType ? FUEL_LABELS[vehicle.fuelType] : undefined}
        />
        <InfoCard
          label="Transmisión"
          value={vehicle.transmission ? TRANSMISSION_LABELS[vehicle.transmission] : undefined}
        />
        <InfoCard label="Motor" value={vehicle.engineSize} />
        <InfoCard label="Sucursal" value={vehicle.locationName} />
        <InfoCard
          label="Precio venta"
          value={
            vehicle.basePrice != null
              ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(vehicle.basePrice)
              : undefined
          }
        />
        <InfoCard
          label="Precio costo"
          value={
            vehicle.costPrice != null
              ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(vehicle.costPrice)
              : undefined
          }
        />
      </div>

      {/* Image gallery */}
      <div className="mb-6 rounded-lg border border-border p-4">
        <h2 className="mb-3 text-sm font-semibold">Fotos</h2>
        <VehicleImageGallery vehicleId={vehicleId} />
      </div>

      {vehicle.description && (
        <div className="mb-6 rounded-lg border border-border bg-card p-4">
          <p className="mb-1 text-xs font-medium text-muted-foreground">Descripción</p>
          <p className="text-sm">{vehicle.description}</p>
        </div>
      )}

      {/* Reservations */}
      <div className="rounded-lg border border-border">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Reservas</h2>
          {activeReservation && (
            <button
              onClick={() => setCancelReservationId(activeReservation.id)}
              className="text-xs text-destructive hover:underline"
            >
              Cancelar reserva activa
            </button>
          )}
        </div>
        {reservations.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">Sin reservas.</p>
        ) : (
          <div className="divide-y divide-border">
            {reservations.map(r => (
              <div key={r.id} className="flex items-start justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{r.contactName}</p>
                  {r.opportunityTitle && (
                    <Link
                      to={`/opportunities/${r.opportunityId}`}
                      className="text-xs text-primary hover:underline"
                    >
                      {r.opportunityTitle}
                    </Link>
                  )}
                  {r.notes && <p className="text-xs text-muted-foreground">{r.notes}</p>}
                  <p className="text-xs text-muted-foreground">
                    Reservado {format(new Date(r.reservedAt), "dd MMM yyyy HH:mm", { locale: es })}
                    {r.expiresAt && ` · Vence ${format(new Date(r.expiresAt), "dd MMM yyyy HH:mm", { locale: es })}`}
                  </p>
                </div>
                <Badge variant={r.active ? "warning" : "muted"}>
                  {r.active ? "Activa" : "Cancelada"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      <PublicationDetail publications={publications} vehicle={vehicle} />

      {/* Financing */}
      <div className="mt-6 rounded-lg border border-border">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Financiamiento</h2>
          <button
            onClick={() => setShowFinancingCreate(true)}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva solicitud
          </button>
        </div>
        {financingRequests.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">Sin solicitudes de financiamiento.</p>
        ) : (
          <div className="divide-y divide-border">
            {financingRequests.map(req => (
              <div key={req.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{req.financier?.name ?? "—"}</p>
                    <FinancingStatusBadge status={req.status} />
                  </div>
                  {req.contact && (
                    <p className="text-xs text-muted-foreground">Contacto: {req.contact.name}</p>
                  )}
                  <div className="mt-0.5 flex gap-3 text-xs text-muted-foreground">
                    {req.requestedAmount != null && (
                      <span>Solicitado: {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(req.requestedAmount)}</span>
                    )}
                    {req.approvedAmount != null && (
                      <span>Aprobado: {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(req.approvedAmount)}</span>
                    )}
                    {req.termMonths != null && <span>{req.termMonths} cuotas</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(req.createdAt), "dd MMM yyyy", { locale: es })}
                    {req.assignedTo && ` · ${req.assignedTo.name}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => setFinancingStatusTarget(req)}
                    className="rounded-md border border-border px-2.5 py-1 text-xs hover:bg-accent"
                  >
                    Actualizar
                  </button>
                  <button
                    onClick={() => setFinancingDeleteId(req.id)}
                    className="rounded-md px-2.5 py-1 text-xs text-destructive hover:bg-destructive/10"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar vehículo">
        <VehicleForm
          defaultValues={{
            name: vehicle.name,
            description: vehicle.description,
            sku: vehicle.sku,
            basePrice: vehicle.basePrice,
            active: vehicle.active,
            vin: vehicle.vin,
            make: vehicle.make,
            model: vehicle.model,
            version: vehicle.version,
            year: vehicle.year,
            color: vehicle.color,
            mileage: vehicle.mileage,
            condition: vehicle.condition,
            fuelType: vehicle.fuelType,
            transmission: vehicle.transmission,
            engineSize: vehicle.engineSize,
            costPrice: vehicle.costPrice,
            vehicleStatus: vehicle.vehicleStatus,
            locationId: vehicle.locationId,
          }}
          onSubmit={handleUpdate}
          isLoading={updateVehicle.isPending}
        />
      </Modal>

      <Modal open={showReserve} onClose={() => setShowReserve(false)} title="Crear reserva">
        <VehicleReservationForm
          vehicleId={vehicleId}
          onSubmit={handleReservation}
          isLoading={createReservation.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={open => !open && setShowDelete(false)}
        title="Eliminar vehículo"
        description={
          publications.length > 0
            ? `¿Dar de baja el vehículo ${vehicle.make} ${vehicle.model}? Se eliminarán también ${publications.length} publicación${publications.length !== 1 ? "es" : ""} asociada${publications.length !== 1 ? "s" : ""}. Esta acción no se puede deshacer.`
            : `¿Dar de baja el vehículo ${vehicle.make} ${vehicle.model}? Esta acción no se puede deshacer.`
        }
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />

      <PublishModal
        open={showPublish}
        onClose={() => setShowPublish(false)}
        vehicle={vehicle}
      />

      <ConfirmDialog
        open={cancelReservationId !== null}
        onOpenChange={open => !open && setCancelReservationId(null)}
        title="Cancelar reserva"
        description="¿Cancelar la reserva activa? El vehículo volverá a estar disponible."
        confirmLabel="Cancelar reserva"
        variant="destructive"
        onConfirm={handleCancelReservation}
      />

      <FinancingCreateModal
        open={showFinancingCreate}
        onClose={() => setShowFinancingCreate(false)}
        vehicleId={vehicleId}
        onSubmit={data => createFinancingRequest.mutate(data, { onSuccess: () => setShowFinancingCreate(false) })}
        isLoading={createFinancingRequest.isPending}
      />

      {financingStatusTarget && (
        <FinancingUpdateModal
          open={true}
          onClose={() => setFinancingStatusTarget(null)}
          request={financingStatusTarget}
          onSubmit={req =>
            updateFinancingStatus.mutate(
              { id: financingStatusTarget.id, req },
              { onSuccess: () => setFinancingStatusTarget(null) }
            )
          }
          isLoading={updateFinancingStatus.isPending}
        />
      )}

      <ConfirmDialog
        open={financingDeleteId !== null}
        onOpenChange={open => !open && setFinancingDeleteId(null)}
        title="Eliminar solicitud"
        description="¿Eliminar esta solicitud de financiamiento? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={() => {
          if (financingDeleteId == null) return
          deleteFinancingRequest.mutate(financingDeleteId, { onSuccess: () => setFinancingDeleteId(null) })
        }}
      />

      {showSaleModal && (
        <SaleModal
          vehicleId={vehicleId}
          vehicleName={`${vehicle.make} ${vehicle.model} ${vehicle.version ?? ""}`}
          basePrice={vehicle.basePrice}
          onClose={() => setShowSaleModal(false)}
        />
      )}
    </div>
  )
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_FINANCING_LABELS: Record<FinancingStatus, string> = {
  DRAFT: "Borrador",
  SUBMITTED: "Enviada",
  IN_REVIEW: "En revisión",
  APPROVED: "Aprobada",
  CONDITIONALLY_APPROVED: "Aprobada c/cond.",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
}

const STATUS_FINANCING_VARIANTS: Record<FinancingStatus, "muted" | "primary" | "warning" | "success" | "danger"> = {
  DRAFT: "muted",
  SUBMITTED: "primary",
  IN_REVIEW: "warning",
  APPROVED: "success",
  CONDITIONALLY_APPROVED: "warning",
  REJECTED: "danger",
  CANCELLED: "muted",
}

function FinancingStatusBadge({ status }: { status: FinancingStatus }) {
  return (
    <Badge variant={STATUS_FINANCING_VARIANTS[status]}>
      {STATUS_FINANCING_LABELS[status]}
    </Badge>
  )
}

// ── Create modal ──────────────────────────────────────────────────────────────

const NEXT_STATUSES: Partial<Record<FinancingStatus, FinancingStatus[]>> = {
  DRAFT: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["IN_REVIEW", "CANCELLED"],
  IN_REVIEW: ["APPROVED", "CONDITIONALLY_APPROVED", "REJECTED", "CANCELLED"],
  CONDITIONALLY_APPROVED: ["APPROVED", "REJECTED", "CANCELLED"],
}

function FinancingCreateModal({
  open,
  onClose,
  vehicleId,
  onSubmit,
  isLoading,
}: {
  open: boolean
  onClose: () => void
  vehicleId: number
  onSubmit: (data: FinancingCreateRequest) => void
  isLoading: boolean
}) {
  const { data: financiers = [] } = useFinanciers()
  const { data: contactsPage } = useContacts({ size: 200 })
  const contacts = contactsPage?.content ?? []
  const [form, setForm] = useState<Partial<FinancingCreateRequest>>({ vehicleId })

  const set = (k: keyof FinancingCreateRequest, v: string | number | undefined) =>
    setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.contactId || !form.financierId || !form.requestedAmount) return
    onSubmit(form as FinancingCreateRequest)
  }

  return (
    <Modal open={open} onClose={onClose} title="Nueva solicitud de financiamiento">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Contacto *</label>
          <select
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.contactId ?? ""}
            onChange={e => set("contactId", e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">Seleccionar contacto…</option>
            {contacts.map(c => (
              <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Financiador *</label>
          <select
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.financierId ?? ""}
            onChange={e => set("financierId", e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">Seleccionar financiador…</option>
            {financiers.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Monto solicitado *</label>
            <input
              type="number"
              min={0}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.requestedAmount ?? ""}
              onChange={e => set("requestedAmount", e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Entrada</label>
            <input
              type="number"
              min={0}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.downPayment ?? ""}
              onChange={e => set("downPayment", e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Plazo (meses)</label>
          <input
            type="number"
            min={1}
            max={120}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.termMonths ?? ""}
            onChange={e => set("termMonths", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Notas</label>
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.notes ?? ""}
            onChange={e => set("notes", e.target.value || undefined)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? "Guardando…" : "Crear solicitud"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── Update status modal ───────────────────────────────────────────────────────

function FinancingUpdateModal({
  open,
  onClose,
  request,
  onSubmit,
  isLoading,
}: {
  open: boolean
  onClose: () => void
  request: FinancingRequestResponse
  onSubmit: (req: FinancingUpdateStatusRequest) => void
  isLoading: boolean
}) {
  const nextStatuses = NEXT_STATUSES[request.status] ?? []
  const [form, setForm] = useState<Partial<FinancingUpdateStatusRequest>>({})

  const set = (k: keyof FinancingUpdateStatusRequest, v: string | number | undefined) =>
    setForm(prev => ({ ...prev, [k]: v }))

  const showResolutionFields =
    form.status === "APPROVED" || form.status === "CONDITIONALLY_APPROVED"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.status) return
    onSubmit(form as FinancingUpdateStatusRequest)
  }

  if (nextStatuses.length === 0) return null

  return (
    <Modal open={open} onClose={onClose} title="Actualizar estado">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Nuevo estado *</label>
          <select
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.status ?? ""}
            onChange={e => set("status", e.target.value as FinancingStatus || undefined)}
          >
            <option value="">Seleccionar…</option>
            {nextStatuses.map(s => (
              <option key={s} value={s}>{STATUS_FINANCING_LABELS[s]}</option>
            ))}
          </select>
        </div>
        {showResolutionFields && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Monto aprobado</label>
              <input
                type="number"
                min={0}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.approvedAmount ?? ""}
                onChange={e => set("approvedAmount", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tasa de interés (%)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.interestRate ?? ""}
                onChange={e => set("interestRate", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Cuota mensual</label>
              <input
                type="number"
                min={0}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.monthlyPayment ?? ""}
                onChange={e => set("monthlyPayment", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
          </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-medium">Notas del financiador</label>
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.financierNotes ?? ""}
            onChange={e => set("financierNotes", e.target.value || undefined)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? "Guardando…" : "Actualizar"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
