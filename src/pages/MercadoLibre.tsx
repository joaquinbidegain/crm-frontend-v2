import { useState } from "react"
import * as Tabs from "@radix-ui/react-tabs"
import * as Dialog from "@radix-ui/react-dialog"
import { ExternalLink, Pause, Play, X, MessageSquare, CheckCircle, Wifi, WifiOff, RefreshCw, Download, AlertCircle, CheckCircle2 } from "lucide-react"
import {
  useMlConnections,
  useMlListings,
  useMlUnansweredQuestions,
  usePauseListing,
  useActivateListing,
  useCloseListing,
  useAnswerQuestion,
  useSyncCatalog,
} from "@/features/mercadolibre/hooks/useMercadoLibre"
import { mlApi, type MlListing, type MlQuestion, type SyncResult } from "@/features/mercadolibre/api/mlApi"
import type { MlConnection } from "@/features/mercadolibre/api/mlApi"

const STATUS_LABEL: Record<MlListing["status"], { label: string; color: string }> = {
  ACTIVE:  { label: "Activo",   color: "bg-green-100 text-green-800" },
  PAUSED:  { label: "Pausado",  color: "bg-yellow-100 text-yellow-800" },
  CLOSED:  { label: "Cerrado",  color: "bg-gray-100 text-gray-700" },
  PENDING: { label: "Pendiente",color: "bg-blue-100 text-blue-800" },
  ERROR:   { label: "Error",    color: "bg-red-100 text-red-800" },
}

export function MercadoLibre() {
  const { data: connections = [], isLoading: loadingConns, isError: mlHubError } = useMlConnections()
  const { data: questions = [] } = useMlUnansweredQuestions()

  const activeConn = connections.find(c => c.active)
  const { data: listings = [] } = useMlListings(activeConn?.id)

  const pause = usePauseListing()
  const activate = useActivateListing()
  const close = useCloseListing()
  const answer = useAnswerQuestion()

  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)
  const sync = useSyncCatalog((result) => setSyncResult(result))

  const handleConnect = async () => {
    try {
      const url = await mlApi.getAuthUrl(1)
      window.open(url, "_blank", "width=600,height=700")
    } catch {
      alert("No se pudo conectar con ML Hub. Asegurate de que el servicio esté corriendo en el puerto 8082.")
    }
  }

  const mlHubDown = mlHubError

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">MercadoLibre</h1>
          <p className="text-sm text-muted-foreground">Gestión de publicaciones, preguntas y órdenes</p>
        </div>

        {/* Connection status + sync button */}
        {activeConn ? (
          <div className="flex items-center gap-3">
            <button
              onClick={() => sync.mutate(activeConn.id)}
              disabled={sync.isPending}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              title="Importar publicaciones activas de ML al catálogo del CRM"
            >
              <RefreshCw className={`h-4 w-4 ${sync.isPending ? "animate-spin" : ""}`} />
              {sync.isPending ? "Sincronizando..." : "Sincronizar catálogo"}
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm">
              <Wifi className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-800">{activeConn.mlNickname ?? activeConn.mlUserId}</span>
              <span className="text-green-600">conectado</span>
            </div>
          </div>
        ) : (
          <button
            onClick={handleConnect}
            className="rounded-md bg-[#FFE600] px-4 py-2 text-sm font-semibold text-[#333] hover:bg-[#FFE600]/90"
          >
            Conectar cuenta ML
          </button>
        )}
      </div>

      {/* ml-hub offline banner */}
      {mlHubDown && (
        <div className="flex items-center gap-3 rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            El servicio <strong>ml-hub</strong> no está disponible en el puerto 8082.
            Las publicaciones de MercadoLibre requieren que ese servicio esté corriendo.
          </span>
        </div>
      )}

      <Tabs.Root defaultValue="listings">
        <Tabs.List className="flex gap-1 border-b border-border pb-0">
          {[
            { value: "listings", label: "Mis Avisos" },
            { value: "questions", label: `Preguntas${questions.length > 0 ? ` (${questions.length})` : ""}` },
            { value: "config", label: "Configuración" },
          ].map(tab => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className="rounded-t-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {/* ── Listings ── */}
        <Tabs.Content value="listings" className="mt-4">
          {listings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No hay avisos publicados. Publicá un vehículo desde su ficha de detalle.
            </div>
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border">
              {listings.map(listing => (
                <ListingRow
                  key={listing.id}
                  listing={listing}
                  connectionId={activeConn?.id}
                  onPause={() => pause.mutate(listing.id)}
                  onActivate={() => activate.mutate(listing.id)}
                  onClose={() => {
                    if (confirm("¿Cerrar este aviso definitivamente?")) close.mutate(listing.id)
                  }}
                />
              ))}
            </div>
          )}
        </Tabs.Content>

        {/* ── Questions ── */}
        <Tabs.Content value="questions" className="mt-4">
          {questions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No hay preguntas sin responder.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {questions.map(q => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  connectionId={activeConn?.id}
                  onAnswer={(text) =>
                    answer.mutate({ id: q.id, connectionId: activeConn!.id, text })
                  }
                />
              ))}
            </div>
          )}
        </Tabs.Content>

        {/* ── Config ── */}
        <Tabs.Content value="config" className="mt-4">
          <div className="rounded-lg border border-border p-6 space-y-4">
            <h2 className="font-medium">Cuentas conectadas</h2>
            {connections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay cuentas de MercadoLibre conectadas.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-md border border-border">
                {connections.map(conn => (
                  <ConnectionRow key={conn.id} connection={conn} />
                ))}
              </div>
            )}
            <button
              onClick={handleConnect}
              className="rounded-md bg-[#FFE600] px-4 py-2 text-sm font-semibold text-[#333] hover:bg-[#FFE600]/90"
            >
              + Conectar nueva cuenta
            </button>
          </div>
        </Tabs.Content>
      </Tabs.Root>

      {/* Sync result modal */}
      <SyncResultModal result={syncResult} onClose={() => setSyncResult(null)} />
    </div>
  )
}

// ── Sync Result Modal ───────────────────────────────────────────────────────

function SyncResultModal({ result, onClose }: { result: SyncResult | null; onClose: () => void }) {
  if (!result) return null
  const hasErrors = result.errors.length > 0

  return (
    <Dialog.Root open={!!result} onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
          <Dialog.Title className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Download className="h-5 w-5 text-primary" />
            Resultado de sincronización
          </Dialog.Title>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="rounded-lg bg-muted p-3 text-center">
              <p className="text-2xl font-bold">{result.total}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Encontrados en ML</p>
            </div>
            <div className="rounded-lg bg-green-50 border border-green-100 p-3 text-center">
              <p className="text-2xl font-bold text-green-700">{result.imported}</p>
              <p className="text-xs text-green-600 mt-0.5">Importados al CRM</p>
            </div>
            <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-center">
              <p className="text-2xl font-bold text-blue-700">{result.skipped}</p>
              <p className="text-xs text-blue-600 mt-0.5">Ya existían</p>
            </div>
          </div>

          {result.imported > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-sm text-green-800 mb-4">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Se importaron <strong>{result.imported}</strong> vehículo{result.imported !== 1 ? "s" : ""} al inventario del CRM.
                Podés verlos en la sección <strong>Inventario → Vehículos</strong>.
              </span>
            </div>
          )}

          {hasErrors && (
            <div className="space-y-2 mb-4">
              <p className="text-sm font-medium flex items-center gap-1.5 text-red-600">
                <AlertCircle className="h-4 w-4" />
                {result.errors.length} error{result.errors.length !== 1 ? "es" : ""} al importar
              </p>
              <div className="max-h-40 overflow-y-auto rounded-md border border-red-100 divide-y divide-red-100">
                {result.errors.map((err) => (
                  <div key={err.mlItemId} className="px-3 py-2">
                    <p className="text-xs font-medium text-foreground">{err.title || err.mlItemId}</p>
                    <p className="text-xs text-muted-foreground">{err.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.imported === 0 && result.skipped === result.total && result.total > 0 && (
            <p className="text-sm text-muted-foreground mb-4">
              Todos los avisos de ML ya estaban en el CRM. No hay novedades para importar.
            </p>
          )}

          {result.total === 0 && (
            <p className="text-sm text-muted-foreground mb-4">
              No se encontraron avisos activos de vehículos (categoría MLA1744) en tu cuenta de MercadoLibre.
            </p>
          )}

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Cerrar
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function ListingRow({
  listing,
  onPause,
  onActivate,
  onClose,
}: {
  listing: MlListing
  connectionId?: number
  onPause: () => void
  onActivate: () => void
  onClose: () => void
}) {
  const s = STATUS_LABEL[listing.status]
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.color}`}>
          {s.label}
        </span>
        <span className="text-sm font-medium">{listing.mlItemId}</span>
        <span className="text-sm text-muted-foreground">
          ${listing.price?.toLocaleString("es-AR")}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {listing.permalink && (
          <a href={listing.permalink} target="_blank" rel="noreferrer"
             className="text-muted-foreground hover:text-foreground">
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        {listing.status === "ACTIVE" && (
          <button onClick={onPause} title="Pausar" className="text-yellow-600 hover:text-yellow-800">
            <Pause className="h-4 w-4" />
          </button>
        )}
        {listing.status === "PAUSED" && (
          <button onClick={onActivate} title="Activar" className="text-green-600 hover:text-green-800">
            <Play className="h-4 w-4" />
          </button>
        )}
        {(listing.status === "ACTIVE" || listing.status === "PAUSED") && (
          <button onClick={onClose} title="Cerrar" className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}

function QuestionCard({
  question,
  connectionId,
  onAnswer,
}: {
  question: MlQuestion
  connectionId?: number
  onAnswer: (text: string) => void
}) {
  const [reply, setReply] = useState("")
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-lg border border-border p-4 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium">{question.buyerNickname}</span>
            {" · "}{question.mlItemId}
          </p>
          <p className="text-sm">{question.questionText}</p>
        </div>
        <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
      {!open ? (
        <button
          disabled={!connectionId}
          onClick={() => setOpen(true)}
          className="text-xs text-primary hover:underline disabled:opacity-40"
        >
          Responder
        </button>
      ) : (
        <div className="flex gap-2">
          <input
            value={reply}
            onChange={e => setReply(e.target.value)}
            placeholder="Escribí tu respuesta..."
            className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => { onAnswer(reply); setOpen(false); setReply("") }}
            disabled={!reply.trim()}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
          >
            <CheckCircle className="h-3.5 w-3.5" /> Enviar
          </button>
        </div>
      )}
    </div>
  )
}

function ConnectionRow({ connection }: { connection: MlConnection }) {
  const expiresAt = new Date(connection.expiresAt)
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div>
        <p className="text-sm font-medium">{connection.mlNickname ?? connection.mlUserId}</p>
        <p className="text-xs text-muted-foreground">
          Token expira: {expiresAt.toLocaleString("es-AR")}
        </p>
      </div>
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        connection.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
      }`}>
        {connection.active ? "Activo" : "Inactivo"}
      </span>
    </div>
  )
}
