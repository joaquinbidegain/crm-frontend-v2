import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Download, Upload } from "lucide-react"
import { useVehicles } from "@/features/vehicles/hooks/useVehicles"
import { useCreateVehicle } from "@/features/vehicles/hooks/useVehicles"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { VehicleForm } from "@/features/vehicles/components/VehicleForm"
import { ExcelImportModal } from "@/features/excel/components/ExcelImportModal"
import { useExportVehicles, useImportVehicles } from "@/features/excel/hooks/useExcel"
import type { VehicleStatus, VehicleCondition, VehicleRequest } from "@/types/vehicle"

const CHANNEL_CONFIG: Record<string, { label: string; dot: string }> = {
  INSTAGRAM:          { label: "Instagram",     dot: "bg-pink-500" },
  FACEBOOK_MESSENGER: { label: "Facebook",      dot: "bg-blue-700" },
  MERCADOLIBRE:       { label: "MercadoLibre",  dot: "bg-yellow-400" },
}

function PublishedChannels({ channels }: { channels?: string[] }) {
  if (!channels || channels.length === 0) {
    return <span className="text-xs text-muted-foreground">—</span>
  }
  return (
    <div className="flex flex-col gap-1">
      {channels.map(ch => {
        const cfg = CHANNEL_CONFIG[ch] ?? { label: ch, dot: "bg-gray-400" }
        return (
          <span
            key={ch}
            className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
        )
      })}
    </div>
  )
}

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

const CONDITION_LABELS: Record<VehicleCondition, string> = {
  NEW: "Nuevo",
  USED: "Usado",
}

const STATUS_FILTERS: { value: VehicleStatus | undefined; label: string }[] = [
  { value: undefined, label: "Todos" },
  { value: "AVAILABLE", label: "Disponibles" },
  { value: "RESERVED", label: "Reservados" },
  { value: "IN_TRANSIT", label: "En tránsito" },
  { value: "SOLD", label: "Vendidos" },
]

const CONDITION_FILTERS: { value: VehicleCondition | undefined; label: string }[] = [
  { value: undefined, label: "Todos" },
  { value: "NEW", label: "Nuevos" },
  { value: "USED", label: "Usados" },
]

export function Vehicles() {
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | undefined>()
  const [conditionFilter, setConditionFilter] = useState<VehicleCondition | undefined>()
  const [search, setSearch] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const exportVehicles = useExportVehicles()
  const importVehicles = useImportVehicles()

  const { data, isLoading } = useVehicles({
    status: statusFilter,
    condition: conditionFilter,
    search: search || undefined,
    active: true,
    size: 30,
  })
  const vehicles = data?.content ?? []

  const createVehicle = useCreateVehicle()

  const handleCreate = (data: VehicleRequest) => {
    createVehicle.mutate(data, { onSuccess: () => setShowCreate(false) })
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vehículos</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportVehicles.mutate()}
            disabled={exportVehicles.isPending}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar
          </button>
          <button
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar vehículo
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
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
        <div className="flex gap-1">
          {CONDITION_FILTERS.map(f => (
            <button
              key={f.label}
              onClick={() => setConditionFilter(f.value)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                conditionFilter === f.value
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
          placeholder="Buscar marca, modelo, VIN..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="ml-auto w-56 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : vehicles.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No hay vehículos.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Vehículo</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Año</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Condición</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Estado</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Precio venta</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Km</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Sucursal</th>
                <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Publicado en</th>
                <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {vehicles.map(v => (
                <tr key={v.id} className={`hover:bg-muted/30 ${v.vehicleStatus === "SOLD" ? "opacity-60 bg-muted/10" : ""}`}>
                  <td className="px-4 py-3">
                    <Link to={`/vehicles/${v.id}`} className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                        {v.primaryImageUrl
                          ? <img src={v.primaryImageUrl} alt="" className="h-full w-full object-cover" />
                          : <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                        }
                        {v.vehicleStatus === "SOLD" && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <span className="rotate-[-25deg] border-2 border-green-400 px-1 text-[9px] font-bold uppercase tracking-wider text-green-400">
                              Vendido
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-primary hover:underline">
                          {v.make} {v.model} {v.version}
                        </p>
                        {v.color && <p className="text-xs text-muted-foreground">{v.color}</p>}
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{v.year ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={v.condition === "NEW" ? "primary" : "muted"}>
                      {CONDITION_LABELS[v.condition]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANTS[v.vehicleStatus]}>
                      {STATUS_LABELS[v.vehicleStatus]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {v.basePrice != null
                      ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(v.basePrice)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {v.mileage != null ? v.mileage.toLocaleString("es-AR") : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{v.locationName ?? "—"}</td>
                  <td className="px-4 py-3">
                    <PublishedChannels channels={v.publishedChannels} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/vehicles/${v.id}`} className="text-xs text-primary hover:underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Agregar vehículo">
        <VehicleForm
          onSubmit={handleCreate}
          isLoading={createVehicle.isPending}
        />
      </Modal>

      <ExcelImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        entity="vehicles"
        importMutation={importVehicles}
      />
    </div>
  )
}
