import { useState, useEffect } from "react"
import { CheckCircle2, XCircle, Loader2, ExternalLink } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { usePublish } from "../hooks/usePublish"
import { useSavePublication, useVehicleImages } from "../hooks/useVehicles"
import { useConnections } from "@/features/integrations/whatsapp/hooks/useWhatsApp"
import { useMlConnections, usePublishVehicle } from "@/features/mercadolibre/hooks/useMercadoLibre"
import type { ChannelResult, PublicationRequest } from "../api/publishApi"
import type { Channel } from "@/features/integrations/whatsapp/types"
import type { VehicleResponse } from "@/types/vehicle"

const PUBLISHABLE_CHANNELS: Channel[] = ["INSTAGRAM", "FACEBOOK_MESSENGER"]

type Tab = "social" | "ml"

const CHANNEL_LABELS: Record<string, string> = {
  INSTAGRAM: "Instagram",
  FACEBOOK_MESSENGER: "Facebook",
}

const CHANNEL_COLORS: Record<string, string> = {
  INSTAGRAM: "bg-pink-500",
  FACEBOOK_MESSENGER: "bg-blue-700",
}

interface Props {
  open: boolean
  onClose: () => void
  vehicle: VehicleResponse
}

export function PublishModal({ open, onClose, vehicle }: Props) {
  const { data: connections = [] } = useConnections()
  const { mutate: publish, isPending, data: result, reset } = usePublish()
  const savePublication = useSavePublication(vehicle.id)
  const { data: images = [] } = useVehicleImages(vehicle.id)
  const primaryImage = images.find(i => i.primary)

  const { data: mlConnections = [] } = useMlConnections()
  const mlConn = mlConnections.find(c => c.active)
  const publishToMl = usePublishVehicle()
  const [mlResult, setMlResult] = useState<{ success: boolean; permalink?: string; error?: string } | null>(null)

  const activeChannels = connections
    .filter(c => c.active && PUBLISHABLE_CHANNELS.includes(c.channel))
    .map(c => c.channel)

  const [tab, setTab] = useState<Tab>("social")
  const [selectedChannels, setSelectedChannels] = useState<Channel[]>([])
  const [imageUrl, setImageUrl] = useState(primaryImage?.url ?? "")
  const [description, setDescription] = useState("")

  // Pre-rellenar URL cuando carguen las imágenes
  useEffect(() => {
    if (primaryImage?.url && !imageUrl) setImageUrl(primaryImage.url)
  }, [primaryImage?.url])

  const toggleChannel = (ch: Channel) => {
    setSelectedChannels(prev =>
      prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedChannels.length === 0 || !imageUrl) return

    const req: PublicationRequest = {
      channels: selectedChannels,
      imageUrl,
      title: `${vehicle.make} ${vehicle.model}${vehicle.version ? " " + vehicle.version : ""}`,
      description: description || undefined,
      price: vehicle.basePrice,
      vehicleId: vehicle.id,
      make: vehicle.make,
      model: vehicle.model,
      version: vehicle.version,
      year: vehicle.year,
      condition: vehicle.condition,
      color: vehicle.color,
      mileage: vehicle.mileage,
      locationName: vehicle.locationName,
    }
    publish(req, {
      onSuccess: (res) => {
        res.results
          .filter(r => r.success)
          .forEach(r => savePublication.mutate({ channel: r.channel, postId: r.postId, postUrl: r.postUrl }))
      },
    })
  }

  const handleMlPublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mlConn || !vehicle.basePrice) return
    const fuelMap: Record<string, string> = {
      GASOLINE: "Nafta", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
    }
    const transmissionMap: Record<string, string> = {
      MANUAL: "Manual", AUTOMATIC: "Automática", CVT: "CVT",
    }
    publishToMl.mutate({
      connectionId: mlConn.id,
      crmVehicleId: vehicle.id,
      title: `${vehicle.make} ${vehicle.model}${vehicle.version ? " " + vehicle.version : ""}${vehicle.year ? " " + vehicle.year : ""}`,
      price: vehicle.basePrice,
      description: vehicle.description ?? description,
      condition: vehicle.condition === "NEW" ? "new" : "used",
      imageUrls: images.map(i => i.url),
      brand: vehicle.make,
      model: vehicle.model,
      version: vehicle.version,
      year: vehicle.year,
      kilometers: vehicle.mileage,
      fuelType: vehicle.fuelType ? fuelMap[vehicle.fuelType] : undefined,
      transmission: vehicle.transmission ? transmissionMap[vehicle.transmission] : undefined,
      color: vehicle.color,
      vehicleCondition: vehicle.condition === "NEW" ? "Nuevo" : "Usado",
    }, {
      onSuccess: (res) => {
        // Registrar en CRM para que aparezca en el listado y la ficha
        savePublication.mutate({ channel: "MERCADOLIBRE", postId: res.mlItemId, postUrl: res.permalink })
        setMlResult({ success: true, permalink: res.permalink })
      },
      onError: () => setMlResult({ success: false, error: "Error al publicar en MercadoLibre." }),
    })
  }

  const handleClose = () => {
    reset()
    setSelectedChannels([])
    setImageUrl(primaryImage?.url ?? "")
    setDescription("")
    setMlResult(null)
    onClose()
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <Modal open={open} onClose={handleClose} title="Publicar vehículo">
      {/* Tab switcher */}
      <div className="mb-4 flex gap-1 border-b border-border">
        {(["social", "ml"] as Tab[]).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? "border-b-2 border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "social" ? "Redes Sociales" : "MercadoLibre"}
          </button>
        ))}
      </div>

      {/* ── MercadoLibre tab ──────────────────────────────────────────────── */}
      {tab === "ml" && (
        mlResult ? (
          <div className="space-y-3">
            <div className={`flex items-start gap-3 rounded-lg border p-3 ${
              mlResult.success
                ? "border-green-200 bg-green-50"
                : "border-destructive/30 bg-destructive/5"
            }`}>
              {mlResult.success
                ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              }
              <div>
                <p className="text-sm font-medium">MercadoLibre</p>
                {mlResult.success ? (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">Publicado correctamente</p>
                    {mlResult.permalink && (
                      <a href={mlResult.permalink} target="_blank" rel="noreferrer"
                         className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                        Ver aviso <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-destructive">{mlResult.error}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={handleClose}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleMlPublish} className="space-y-4">
            {!mlConn ? (
              <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                No hay una cuenta de MercadoLibre conectada.{" "}
                <a href="/mercadolibre" className="font-medium underline">
                  Conectar cuenta
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Cuenta: <span className="font-medium">{mlConn.mlNickname ?? mlConn.mlUserId}</span>
              </div>
            )}

            {/* Preview */}
            <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
              <p className="font-medium">
                {vehicle.make} {vehicle.model} {vehicle.version} {vehicle.year}
              </p>
              <p className="text-xs text-muted-foreground">
                {vehicle.condition === "NEW" ? "Nuevo" : "Usado"}
                {vehicle.mileage != null && ` · ${vehicle.mileage.toLocaleString("es-AR")} km`}
              </p>
              {vehicle.basePrice != null ? (
                <p className="mt-1 text-sm font-semibold text-primary">
                  {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(vehicle.basePrice)}
                </p>
              ) : (
                <p className="mt-1 text-xs text-destructive">Este vehículo no tiene precio de venta definido.</p>
              )}
              {images.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">{images.length} foto{images.length !== 1 ? "s" : ""} adjuntas</p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <button type="button" onClick={handleClose}
                className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-accent">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={publishToMl.isPending || !mlConn || !vehicle.basePrice}
                className="flex items-center gap-2 rounded-md bg-[#FFE600] px-4 py-2 text-sm font-semibold text-[#333] hover:bg-[#FFE600]/90 disabled:opacity-50"
              >
                {publishToMl.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {publishToMl.isPending ? "Publicando..." : "Publicar en MercadoLibre"}
              </button>
            </div>
          </form>
        )
      )}

      {tab === "social" && (result ? (
        // ── Resultados ────────────────────────────────────────────────────────
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Resultado de la publicación:</p>
          {result.results.map((r: ChannelResult) => (
            <div
              key={r.channel}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                r.success ? "border-green-200 bg-green-50 dark:bg-green-950/20" : "border-destructive/30 bg-destructive/5"
              }`}
            >
              {r.success
                ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              }
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{CHANNEL_LABELS[r.channel] ?? r.channel}</p>
                {r.success ? (
                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">Publicado correctamente</p>
                    {r.postUrl && (
                      <a
                        href={r.postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Ver post <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-destructive">{r.error}</p>
                )}
              </div>
            </div>
          ))}
          <div className="flex justify-end pt-2">
            <button
              onClick={handleClose}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Cerrar
            </button>
          </div>
        </div>
      ) : (
        // ── Formulario ───────────────────────────────────────────────────────
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Canales */}
          <div>
            <label className="mb-2 block text-sm font-medium">Publicar en</label>
            {activeChannels.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay canales Meta conectados. Configurá Instagram o Facebook en{" "}
                <a href="/integrations" className="text-primary hover:underline">Integraciones</a>.
              </p>
            ) : (
              <div className="flex gap-2">
                {activeChannels.map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleChannel(ch)}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                      selectedChannels.includes(ch)
                        ? "border-primary bg-primary/10 font-medium text-primary"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${CHANNEL_COLORS[ch]}`} />
                    {CHANNEL_LABELS[ch]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vista previa del vehículo */}
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
            <p className="font-medium">
              {vehicle.make} {vehicle.model} {vehicle.version}
            </p>
            <p className="text-xs text-muted-foreground">
              {vehicle.year && `${vehicle.year} · `}
              {vehicle.condition === "NEW" ? "Nuevo" : "Usado"}
              {vehicle.mileage != null && ` · ${vehicle.mileage.toLocaleString("es-AR")} km`}
              {vehicle.color && ` · ${vehicle.color}`}
            </p>
            {vehicle.basePrice != null && (
              <p className="mt-1 text-sm font-semibold text-primary">
                {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(vehicle.basePrice)}
              </p>
            )}
          </div>

          {/* Selección de imagen */}
          <div>
            <label className="mb-1 block text-sm font-medium">Imagen *</label>
            {images.length > 0 ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {images.map(img => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`h-16 w-16 overflow-hidden rounded-md border-2 transition-colors ${
                        imageUrl === img.url ? "border-primary" : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <img src={img.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {imageUrl ? "Imagen seleccionada" : "Seleccioná una imagen"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  required
                  placeholder="https://..."
                  className={inputCls}
                />
                <p className="text-xs text-muted-foreground">
                  No hay fotos cargadas. Podés subir imágenes desde el detalle del vehículo o pegar una URL.
                </p>
              </div>
            )}
            <input type="hidden" value={imageUrl} required={images.length > 0} />
          </div>

          {/* Descripción adicional */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Descripción adicional <span className="font-normal text-muted-foreground">(opcional)</span>
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Equipamiento, financiación, accesorios incluidos..."
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-accent"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending || selectedChannels.length === 0 || !imageUrl}
              className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isPending ? "Publicando..." : "Publicar"}
            </button>
          </div>
        </form>
      ))}
    </Modal>
  )
}
