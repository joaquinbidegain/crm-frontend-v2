import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Edit, Share2, ExternalLink } from "lucide-react"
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
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { VehicleForm } from "@/features/vehicles/components/VehicleForm"
import { VehicleReservationForm } from "@/features/vehicles/components/VehicleReservationForm"
import { PublishModal } from "@/features/vehicles/components/PublishModal"
import { PublicationInsights } from "@/features/vehicles/components/PublicationInsights"
import { VehicleImageGallery } from "@/features/vehicles/components/VehicleImageGallery"
import type { VehicleStatus, VehicleRequest, VehicleReservationRequest } from "@/types/vehicle"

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
    { status: "SOLD", label: "Marcar como vendido", variant: "bg-green-600 text-white hover:bg-green-700" },
    { status: "IN_TRANSIT", label: "Marcar en tránsito", variant: "border border-border hover:bg-accent" },
  ],
  IN_TRANSIT: [
    { status: "AVAILABLE", label: "Marcar disponible", variant: "border border-primary text-primary hover:bg-primary/10" },
    { status: "SOLD", label: "Marcar como vendido", variant: "bg-green-600 text-white hover:bg-green-700" },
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

  const { data: vehicle, isLoading, error, refetch } = useVehicle(vehicleId)
  const { data: reservations = [] } = useVehicleReservations(vehicleId)
  const { data: publications = [] } = useVehiclePublications(vehicleId)

  const updateVehicle = useUpdateVehicle()
  const deleteVehicle = useDeleteVehicle()
  const changeStatus = useChangeVehicleStatus()
  const createReservation = useCreateReservation()
  const cancelReservation = useCancelReservation()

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

      {/* Publications */}
      {publications.length > 0 && (
        <div className="mt-4 rounded-lg border border-border">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Publicaciones en redes sociales</h2>
          </div>
          <div className="divide-y divide-border">
            {publications.map(p => (
              <div key={p.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        p.channel === "INSTAGRAM" ? "bg-pink-500" : "bg-blue-700"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium">
                        {p.channel === "INSTAGRAM" ? "Instagram" : "Facebook"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(p.publishedAt), "dd MMM yyyy HH:mm", { locale: es })}
                        {p.publishedByName && ` · ${p.publishedByName}`}
                      </p>
                    </div>
                  </div>
                  {p.postUrl && (
                    <a
                      href={p.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      Ver post <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                {p.postId && (
                  <div className="ml-5 mt-2">
                    <PublicationInsights mediaId={p.postId} channel={p.channel} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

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
        description={`¿Dar de baja el vehículo ${vehicle.make} ${vehicle.model}? Esta acción no se puede deshacer.`}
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
    </div>
  )
}
