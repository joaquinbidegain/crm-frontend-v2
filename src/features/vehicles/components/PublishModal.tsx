import { useState, useEffect } from "react"
import { CheckCircle2, XCircle, Loader2, ExternalLink, MapPin, Gauge, Fuel, Settings2 } from "lucide-react"
import * as Dialog from "@radix-ui/react-dialog"
import { usePublish } from "../hooks/usePublish"
import { useSavePublication, useVehicleImages } from "../hooks/useVehicles"
import { useConnections } from "@/features/integrations/whatsapp/hooks/useWhatsApp"
import { useMlConnections, usePublishVehicle } from "@/features/mercadolibre/hooks/useMercadoLibre"
import type { ChannelResult, PublicationRequest } from "../api/publishApi"
import type { Channel } from "@/features/integrations/whatsapp/types"
import type { VehicleResponse } from "@/types/vehicle"

const SOCIAL_CHANNELS: Channel[] = ["INSTAGRAM", "FACEBOOK_MESSENGER"]

const CHANNEL_CONFIG: Record<string, { label: string; dot: string }> = {
  INSTAGRAM:          { label: "Instagram",    dot: "bg-pink-500" },
  FACEBOOK_MESSENGER: { label: "Facebook",     dot: "bg-blue-700" },
  MERCADOLIBRE:       { label: "MercadoLibre", dot: "bg-yellow-400" },
}

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Nafta", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}
const TRANSMISSION_LABELS: Record<string, string> = {
  MANUAL: "Manual", AUTOMATIC: "Automática", CVT: "CVT",
}

type Tab = "social" | "ml"

interface Props {
  open: boolean
  onClose: () => void
  vehicle: VehicleResponse
}

// ── Preview card ──────────────────────────────────────────────────────────────

function PublishPreview({
  imageUrl,
  title,
  price,
  description,
  vehicle,
  channels,
}: {
  imageUrl: string
  title: string
  price: string
  description: string
  vehicle: VehicleResponse
  channels: string[]
}) {
  const parsedPrice = parseFloat(price.replace(/\./g, "").replace(",", "."))

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Vista previa
      </p>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {/* Image */}
        <div className="aspect-video w-full bg-muted">
          {imageUrl ? (
            <img src={imageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          {/* Title + condition */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug">
              {title || <span className="text-muted-foreground">Sin título</span>}
            </h3>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
              vehicle.condition === "NEW" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
            }`}>
              {vehicle.condition === "NEW" ? "Nuevo" : "Usado"}
            </span>
          </div>

          {/* Price */}
          {price && !isNaN(parsedPrice) ? (
            <p className="text-xl font-bold text-primary">
              {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(parsedPrice)}
            </p>
          ) : price ? (
            <p className="text-xl font-bold text-primary">{price}</p>
          ) : null}

          {/* Tech specs pills */}
          <div className="flex flex-wrap gap-1.5">
            {vehicle.mileage != null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                <Gauge className="h-3 w-3" />
                {vehicle.mileage.toLocaleString("es-AR")} km
              </span>
            )}
            {vehicle.fuelType && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                <Fuel className="h-3 w-3" />
                {FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
              </span>
            )}
            {vehicle.transmission && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                <Settings2 className="h-3 w-3" />
                {TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission}
              </span>
            )}
            {vehicle.color && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {vehicle.color}
              </span>
            )}
            {vehicle.locationName && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {vehicle.locationName}
              </span>
            )}
          </div>

          {/* Description */}
          {description && (
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-4">
              {description}
            </p>
          )}

          {/* Channel badges */}
          {channels.length > 0 && (
            <div className="flex flex-wrap gap-1 border-t border-border pt-3">
              {channels.map(ch => {
                const cfg = CHANNEL_CONFIG[ch] ?? { label: ch, dot: "bg-gray-400" }
                return (
                  <span key={ch} className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                  </span>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main modal ────────────────────────────────────────────────────────────────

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
    .filter(c => c.active && SOCIAL_CHANNELS.includes(c.channel))
    .map(c => c.channel)

  const [tab, setTab] = useState<Tab>("social")
  const [selectedChannels, setSelectedChannels] = useState<Channel[]>([])
  const [selectedImageUrl, setSelectedImageUrl] = useState("")

  // Editable publication fields (pre-filled from vehicle, independent)
  const defaultTitle = `${vehicle.make} ${vehicle.model}${vehicle.version ? " " + vehicle.version : ""}${vehicle.year ? " " + vehicle.year : ""}`
  const defaultPrice = vehicle.basePrice != null ? String(vehicle.basePrice) : ""
  const [title, setTitle] = useState(defaultTitle)
  const [price, setPrice] = useState(defaultPrice)
  const [description, setDescription] = useState(vehicle.description ?? "")

  useEffect(() => {
    if (primaryImage?.url && !selectedImageUrl) setSelectedImageUrl(primaryImage.url)
  }, [primaryImage?.url])

  const toggleChannel = (ch: Channel) =>
    setSelectedChannels(prev => prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch])

  const snapshot = () => ({
    publishedTitle: title,
    publishedPrice: parseFloat(price) || undefined,
    publishedDescription: description || undefined,
    publishedImageUrl: selectedImageUrl || undefined,
  })

  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedChannels.length === 0 || !selectedImageUrl) return
    const req: PublicationRequest = {
      channels: selectedChannels,
      imageUrl: selectedImageUrl,
      title,
      description: description || undefined,
      price: parseFloat(price) || undefined,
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
          .filter((r: ChannelResult) => r.success)
          .forEach((r: ChannelResult) =>
            savePublication.mutate({ channel: r.channel, postId: r.postId, postUrl: r.postUrl, ...snapshot() })
          )
      },
    })
  }

  const handleMlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mlConn || !price) return
    publishToMl.mutate({
      connectionId: mlConn.id,
      crmVehicleId: vehicle.id,
      title,
      price: parseFloat(price),
      description: description || undefined,
      condition: vehicle.condition === "NEW" ? "new" : "used",
      imageUrls: images.map(i => i.url),
      brand: vehicle.make,
      model: vehicle.model,
      version: vehicle.version,
      year: vehicle.year,
      kilometers: vehicle.mileage,
      fuelType: vehicle.fuelType ? FUEL_LABELS[vehicle.fuelType] : undefined,
      transmission: vehicle.transmission ? TRANSMISSION_LABELS[vehicle.transmission] : undefined,
      color: vehicle.color,
      vehicleCondition: vehicle.condition === "NEW" ? "Nuevo" : "Usado",
    }, {
      onSuccess: (res) => {
        savePublication.mutate({ channel: "MERCADOLIBRE", postId: res.mlItemId, postUrl: res.permalink, ...snapshot() })
        setMlResult({ success: true, permalink: res.permalink })
      },
      onError: () => setMlResult({ success: false, error: "Error al publicar en MercadoLibre." }),
    })
  }

  const handleClose = () => {
    reset()
    setSelectedChannels([])
    setSelectedImageUrl(primaryImage?.url ?? "")
    setTitle(defaultTitle)
    setPrice(defaultPrice)
    setDescription(vehicle.description ?? "")
    setMlResult(null)
    onClose()
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
  const previewChannels = tab === "social" ? selectedChannels : (mlConn ? ["MERCADOLIBRE"] : [])

  return (
    <Dialog.Root open={open} onOpenChange={v => !v && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background shadow-xl outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <Dialog.Title className="text-base font-semibold">Publicar vehículo</Dialog.Title>
            <button onClick={handleClose} className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground">
              <XCircle className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-border px-6">
            {(["social", "ml"] as Tab[]).map(t => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                  tab === t ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}>
                {t === "social" ? "Redes Sociales" : "MercadoLibre"}
              </button>
            ))}
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-2 gap-0 divide-x divide-border">

            {/* ── Left: form ── */}
            <div className="max-h-[70vh] overflow-y-auto p-6">

              {/* ── Social result ── */}
              {tab === "social" && result && (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Resultado de la publicación:</p>
                  {result.results.map((r: ChannelResult) => (
                    <div key={r.channel} className={`flex items-start gap-3 rounded-lg border p-3 ${
                      r.success ? "border-green-200 bg-green-50" : "border-destructive/30 bg-destructive/5"
                    }`}>
                      {r.success
                        ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                        : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      }
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{CHANNEL_CONFIG[r.channel]?.label ?? r.channel}</p>
                        {r.success ? (
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">Publicado correctamente</p>
                            {r.postUrl && (
                              <a href={r.postUrl} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                                Ver post <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-destructive">{r.error}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  <button onClick={handleClose}
                    className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    Cerrar
                  </button>
                </div>
              )}

              {/* ── ML result ── */}
              {tab === "ml" && mlResult && (
                <div className="space-y-3">
                  <div className={`flex items-start gap-3 rounded-lg border p-3 ${
                    mlResult.success ? "border-green-200 bg-green-50" : "border-destructive/30 bg-destructive/5"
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
                  <button onClick={handleClose}
                    className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    Cerrar
                  </button>
                </div>
              )}

              {/* ── Social form ── */}
              {tab === "social" && !result && (
                <form onSubmit={handleSocialSubmit} className="space-y-4">
                  {/* Channel selector */}
                  <div>
                    <label className="mb-2 block text-sm font-medium">Publicar en</label>
                    {activeChannels.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay canales Meta conectados.{" "}
                        <a href="/integrations" className="text-primary hover:underline">Configurar</a>
                      </p>
                    ) : (
                      <div className="flex gap-2">
                        {activeChannels.map(ch => (
                          <button key={ch} type="button" onClick={() => toggleChannel(ch)}
                            className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                              selectedChannels.includes(ch)
                                ? "border-primary bg-primary/10 font-medium text-primary"
                                : "border-border hover:bg-accent"
                            }`}>
                            <span className={`h-2 w-2 rounded-full ${CHANNEL_CONFIG[ch]?.dot}`} />
                            {CHANNEL_CONFIG[ch]?.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <EditableFields
                    title={title} setTitle={setTitle}
                    price={price} setPrice={setPrice}
                    description={description} setDescription={setDescription}
                    images={images} selectedImageUrl={selectedImageUrl}
                    setSelectedImageUrl={setSelectedImageUrl}
                    inputCls={inputCls}
                  />

                  <div className="flex justify-end gap-2 border-t border-border pt-3">
                    <button type="button" onClick={handleClose}
                      className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-accent">
                      Cancelar
                    </button>
                    <button type="submit"
                      disabled={isPending || selectedChannels.length === 0 || !selectedImageUrl}
                      className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {isPending ? "Publicando..." : "Publicar"}
                    </button>
                  </div>
                </form>
              )}

              {/* ── ML form ── */}
              {tab === "ml" && !mlResult && (
                <form onSubmit={handleMlSubmit} className="space-y-4">
                  {!mlConn ? (
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                      No hay una cuenta de MercadoLibre conectada.{" "}
                      <a href="/mercadolibre" className="font-medium underline">Conectar cuenta</a>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Cuenta: <span className="font-medium">{mlConn.mlNickname ?? mlConn.mlUserId}</span>
                    </div>
                  )}

                  <EditableFields
                    title={title} setTitle={setTitle}
                    price={price} setPrice={setPrice}
                    description={description} setDescription={setDescription}
                    images={images} selectedImageUrl={selectedImageUrl}
                    setSelectedImageUrl={setSelectedImageUrl}
                    inputCls={inputCls}
                  />

                  <div className="flex justify-end gap-2 border-t border-border pt-3">
                    <button type="button" onClick={handleClose}
                      className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-accent">
                      Cancelar
                    </button>
                    <button type="submit"
                      disabled={publishToMl.isPending || !mlConn || !price}
                      className="flex items-center gap-2 rounded-md bg-[#FFE600] px-4 py-2 text-sm font-semibold text-[#333] hover:bg-[#FFE600]/90 disabled:opacity-50">
                      {publishToMl.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {publishToMl.isPending ? "Publicando..." : "Publicar en MercadoLibre"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* ── Right: preview ── */}
            <div className="max-h-[70vh] overflow-y-auto bg-muted/20 p-6">
              <PublishPreview
                imageUrl={selectedImageUrl}
                title={title}
                price={price}
                description={description}
                vehicle={vehicle}
                channels={previewChannels}
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ── Shared editable fields ────────────────────────────────────────────────────

function EditableFields({
  title, setTitle,
  price, setPrice,
  description, setDescription,
  images, selectedImageUrl, setSelectedImageUrl,
  inputCls,
}: {
  title: string; setTitle: (v: string) => void
  price: string; setPrice: (v: string) => void
  description: string; setDescription: (v: string) => void
  images: { id: number; url: string; primary: boolean }[]
  selectedImageUrl: string; setSelectedImageUrl: (v: string) => void
  inputCls: string
}) {
  return (
    <>
      {/* Image selector */}
      <div>
        <label className="mb-1.5 block text-sm font-medium">Imagen</label>
        {images.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {images.map(img => (
              <button key={img.id} type="button" onClick={() => setSelectedImageUrl(img.url)}
                className={`h-14 w-20 overflow-hidden rounded-md border-2 transition-colors ${
                  selectedImageUrl === img.url ? "border-primary" : "border-border hover:border-muted-foreground"
                }`}>
                <img src={img.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        ) : (
          <input type="url" value={selectedImageUrl} onChange={e => setSelectedImageUrl(e.target.value)}
            placeholder="https://..." className={inputCls} />
        )}
      </div>

      {/* Title */}
      <div>
        <label className="mb-1 block text-sm font-medium">Título de la publicación</label>
        <input value={title} onChange={e => setTitle(e.target.value)} className={inputCls}
          placeholder="Toyota Corolla XEI 2022" />
      </div>

      {/* Price */}
      <div>
        <label className="mb-1 block text-sm font-medium">Precio de publicación</label>
        <input value={price} onChange={e => setPrice(e.target.value)} className={inputCls}
          placeholder="Ej: 12000000 o A convenir" />
        <p className="mt-1 text-xs text-muted-foreground">
          Podés escribir un número o texto libre ("A convenir", "Consultar").
        </p>
      </div>

      {/* Description */}
      <div>
        <label className="mb-1 block text-sm font-medium">Descripción</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)}
          rows={4} className={inputCls}
          placeholder="Equipamiento, financiación, accesorios incluidos..." />
      </div>
    </>
  )
}
