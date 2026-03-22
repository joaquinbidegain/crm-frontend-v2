import { useState } from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ExternalLink, Gauge, Fuel, Settings2, MapPin, ChevronDown, ChevronUp, Trash2 } from "lucide-react"
import { PublicationInsights } from "./PublicationInsights"
import { useDeletePublication } from "../hooks/useVehicles"
import { publishApi } from "../api/publishApi"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import type { VehiclePublicationResponse, VehicleResponse } from "@/types/vehicle"

const CHANNEL_CONFIG: Record<string, { label: string; dot: string; bg: string }> = {
  INSTAGRAM:          { label: "Instagram",    dot: "bg-pink-500",   bg: "bg-pink-50 border-pink-200 text-pink-700" },
  FACEBOOK_MESSENGER: { label: "Facebook",     dot: "bg-blue-700",   bg: "bg-blue-50 border-blue-200 text-blue-700" },
  MERCADOLIBRE:       { label: "MercadoLibre", dot: "bg-yellow-400", bg: "bg-yellow-50 border-yellow-200 text-yellow-700" },
}

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Nafta", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}
const TRANSMISSION_LABELS: Record<string, string> = {
  MANUAL: "Manual", AUTOMATIC: "Automática", CVT: "CVT",
}

const DESCRIPTION_LIMIT = 200

interface Props {
  publications: VehiclePublicationResponse[]
  vehicle: VehicleResponse
}

export function PublicationDetail({ publications, vehicle }: Props) {
  if (publications.length === 0) return null

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Detalles de publicación</h2>
        <span className="text-xs text-muted-foreground">
          {publications.length} publicación{publications.length !== 1 ? "es" : ""}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {publications.map(p => (
          <PublicationCard key={p.id} publication={p} vehicle={vehicle} />
        ))}
      </div>
    </div>
  )
}

function PublicationCard({ publication: p, vehicle }: { publication: VehiclePublicationResponse; vehicle: VehicleResponse }) {
  const [descExpanded, setDescExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const deletePublication = useDeletePublication(vehicle.id)

  const cfg = CHANNEL_CONFIG[p.channel] ?? { label: p.channel, dot: "bg-gray-400", bg: "bg-gray-50 border-gray-200 text-gray-700" }

  const displayTitle       = p.publishedTitle ?? `${vehicle.make} ${vehicle.model}${vehicle.version ? " " + vehicle.version : ""}${vehicle.year ? " " + vehicle.year : ""}`.trim()
  const displayPrice       = p.publishedPrice ?? vehicle.basePrice
  const displayDescription = p.publishedDescription ?? vehicle.description
  const displayImage       = p.publishedImageUrl ?? vehicle.primaryImageUrl

  const handleDelete = async () => {
    // 1. Borrar el post en la red social (si aplica y hay postId)
    if (p.postId && p.channel !== "MERCADOLIBRE") {
      try {
        await publishApi.deletePost(p.postId, p.channel)
      } catch {
        // Si falla la red social igual borramos el registro CRM
      }
    }
    // 2. Borrar el registro en el CRM
    deletePublication.mutate(p.id)
  }

  const isLongDesc = (displayDescription?.length ?? 0) > DESCRIPTION_LIMIT
  const visibleDesc = displayDescription
    ? (isLongDesc && !descExpanded ? displayDescription.slice(0, DESCRIPTION_LIMIT) + "…" : displayDescription)
    : null

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">

      {/* Channel header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.bg}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
          {p.publishedByName && (
            <span className="text-xs text-muted-foreground">· {p.publishedByName}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {format(new Date(p.publishedAt), "dd MMM yyyy", { locale: es })}
          </span>
          {p.postUrl && (
            <a href={p.postUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              Ver <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            onClick={() => setConfirmDelete(true)}
            title="Eliminar publicación"
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Image */}
      {displayImage ? (
        <div className="aspect-video w-full overflow-hidden bg-muted">
          <img src={displayImage} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-muted/40 text-muted-foreground/30">
          <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}

      {/* Body */}
      <div className="p-4 space-y-3">
        {/* Title + condition */}
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold leading-snug">{displayTitle}</p>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
            vehicle.condition === "NEW" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
          }`}>
            {vehicle.condition === "NEW" ? "Nuevo" : "Usado"}
          </span>
        </div>

        {/* Price */}
        {displayPrice != null && (
          <p className="text-lg font-bold text-primary">
            {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(displayPrice)}
          </p>
        )}

        {/* Tech pills */}
        <div className="flex flex-wrap gap-1.5">
          {vehicle.mileage != null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              <Gauge className="h-3 w-3" />{vehicle.mileage.toLocaleString("es-AR")} km
            </span>
          )}
          {vehicle.fuelType && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              <Fuel className="h-3 w-3" />{FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
            </span>
          )}
          {vehicle.transmission && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              <Settings2 className="h-3 w-3" />{TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission}
            </span>
          )}
          {vehicle.color && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              {vehicle.color}
            </span>
          )}
          {vehicle.locationName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />{vehicle.locationName}
            </span>
          )}
        </div>

        {/* Description */}
        {visibleDesc && (
          <div>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {visibleDesc}
            </p>
            {isLongDesc && (
              <button
                onClick={() => setDescExpanded(prev => !prev)}
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                {descExpanded
                  ? <><ChevronUp className="h-3 w-3" /> Ocultar descripción</>
                  : <><ChevronDown className="h-3 w-3" /> Ver descripción completa</>
                }
              </button>
            )}
          </div>
        )}

        {/* Insights */}
        {p.postId && p.channel !== "MERCADOLIBRE" && (
          <div className="border-t border-border pt-3">
            <PublicationInsights mediaId={p.postId} channel={p.channel} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={open => !open && setConfirmDelete(false)}
        title="Eliminar publicación"
        description={`¿Eliminar esta publicación de ${cfg.label}?${p.postId ? " El post también será eliminado de la red social." : ""}`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
