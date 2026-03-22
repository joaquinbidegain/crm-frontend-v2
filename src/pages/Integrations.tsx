import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Instagram, Facebook, MessageCircle, Plus, Trash2, Wifi, WifiOff, AlertCircle, Mail, MessageSquare, CheckCircle2, XCircle, Eye, EyeOff, CalendarDays, Webhook, ChevronDown, ChevronUp, RefreshCw } from "lucide-react"
import * as Dialog from "@radix-ui/react-dialog"
import {
  useWebhookSubscriptions,
  useCreateWebhook,
  useUpdateWebhook,
  useDeleteWebhook,
  useWebhookDeliveries,
} from "@/features/integrations/webhooks/hooks/useWebhooks"
import { WEBHOOK_EVENTS, type WebhookSubscription, type WebhookSubscriptionRequest } from "@/features/integrations/webhooks/api/webhookApi"
import {
  useGoogleCalendarStatus,
  useConnectGoogleCalendar,
  useDisconnectGoogleCalendar,
} from "@/features/integrations/google/hooks/useGoogleCalendar"
import {
  useConnections,
  useCreateConnection,
  useDeleteConnection,
} from "@/features/integrations/whatsapp/hooks/useWhatsApp"
import type { Channel, CreateConnectionRequest, SocialConnectionDTO } from "@/features/integrations/whatsapp/types"
import {
  useEmailConfig,
  useSaveEmailConfig,
  useTestEmail,
  useSmsConfig,
  useSaveSmsConfig,
} from "@/features/communications/hooks/useIntegrationConfig"
import type { EmailConfigRequest, SmsConfigRequest } from "@/features/communications/api/integrationConfigApi"

// ── Channel metadata ──────────────────────────────────────────────────────────

const CHANNEL_META: Record<string, {
  label: string
  icon: React.ReactNode
  color: string
  idLabel: string
  idPlaceholder: string
  tokenLabel: string
  tokenPlaceholder: string
  hint: string
}> = {
  INSTAGRAM: {
    label: "Instagram",
    icon: <Instagram className="h-5 w-5" />,
    color: "text-pink-600",
    idLabel: "Instagram Business Account ID",
    idPlaceholder: "Ej: 17841400000000000",
    tokenLabel: "Page Access Token",
    tokenPlaceholder: "EAABsbCS...",
    hint: "Encontralo en Meta Business Suite → Configuración → Instagram → ID de cuenta.",
  },
  FACEBOOK_MESSENGER: {
    label: "Facebook",
    icon: <Facebook className="h-5 w-5" />,
    color: "text-blue-700",
    idLabel: "Page ID",
    idPlaceholder: "Ej: 123456789012345",
    tokenLabel: "Page Access Token",
    tokenPlaceholder: "EAABsbCS...",
    hint: "Encontralo en Meta Business Suite → Configuración → Páginas → ID de página.",
  },
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function Integrations() {
  const [searchParams, setSearchParams] = useSearchParams()
  const calendarParam = searchParams.get("calendar")
  const [calendarBanner, setCalendarBanner] = useState<"success" | "error" | null>(
    calendarParam === "success" ? "success" : calendarParam === "error" ? "error" : null
  )

  useEffect(() => {
    if (calendarParam) {
      setSearchParams({}, { replace: true })
      const t = setTimeout(() => setCalendarBanner(null), 5000)
      return () => clearTimeout(t)
    }
  }, [])

  return (
    <div className="flex flex-col gap-8 p-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Integraciones</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conectá los canales de comunicación y publicación del CRM.
        </p>
      </div>

      {calendarBanner === "success" && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 border border-green-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Google Calendar conectado correctamente.
        </div>
      )}
      {calendarBanner === "error" && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">
          <XCircle className="h-4 w-4 shrink-0" />
          Error al conectar Google Calendar. Intentá de nuevo.
        </div>
      )}

      {/* WhatsApp */}
      <WhatsAppSection />

      {/* Meta (Instagram + Facebook) */}
      <MetaSection />

      {/* Google Calendar */}
      <GoogleCalendarSection />

      {/* Email SMTP */}
      <EmailSection />

      {/* SMS Twilio */}
      <SmsSection />

      {/* Outbound Webhooks */}
      <WebhooksSection />
    </div>
  )
}

// ── WhatsApp section ──────────────────────────────────────────────────────────

function WhatsAppSection() {
  const { data: connections = [] } = useConnections("WHATSAPP" as Channel)
  const conn = connections[0]

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">WhatsApp Business</h2>
          <p className="text-xs text-muted-foreground">Canal de mensajería directa con clientes</p>
        </div>
        {conn ? (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
            <Wifi className="h-3 w-3" /> Conectado
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <WifiOff className="h-3 w-3" /> Sin configurar
          </span>
        )}
      </div>

      <div className="px-6 py-4">
        {conn ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{conn.displayName ?? "WhatsApp Business"}</p>
              <p className="text-xs text-muted-foreground">Phone Number ID: {conn.externalId}</p>
            </div>
            <a href="/integrations/whatsapp" className="text-xs text-primary hover:underline">
              Configurar →
            </a>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Configurá el canal de WhatsApp desde{" "}
            <a href="/integrations/whatsapp" className="text-primary hover:underline">
              Ajustes de WhatsApp
            </a>
            .
          </p>
        )}
      </div>
    </section>
  )
}

// ── Meta section (Instagram + Facebook) ──────────────────────────────────────

function MetaSection() {
  const { data: allConnections = [] } = useConnections()
  const deleteConn = useDeleteConnection()
  const [addingChannel, setAddingChannel] = useState<"INSTAGRAM" | "FACEBOOK_MESSENGER" | null>(null)

  const instagram = allConnections.filter(c => c.channel === "INSTAGRAM")
  const facebook  = allConnections.filter(c => c.channel === "FACEBOOK_MESSENGER")

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-blue-700 text-white">
          <Instagram className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">Meta (Instagram & Facebook)</h2>
          <p className="text-xs text-muted-foreground">Publicación orgánica de vehículos en redes sociales</p>
        </div>
      </div>

      <div className="divide-y divide-border">
        {/* Instagram */}
        <ChannelBlock
          channel="INSTAGRAM"
          connections={instagram}
          onAdd={() => setAddingChannel("INSTAGRAM")}
          onDelete={(id) => deleteConn.mutate(id)}
        />

        {/* Facebook */}
        <ChannelBlock
          channel="FACEBOOK_MESSENGER"
          connections={facebook}
          onAdd={() => setAddingChannel("FACEBOOK_MESSENGER")}
          onDelete={(id) => deleteConn.mutate(id)}
        />
      </div>

      {/* Info box */}
      <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-6 py-3 text-xs text-muted-foreground rounded-b-xl">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Las publicaciones de vehículos usan el token de acceso configurado aquí.
          En modo de desarrollo las publicaciones son simuladas y no llegan a Meta.
        </span>
      </div>

      {/* Add connection modal */}
      {addingChannel && (
        <AddConnectionModal
          channel={addingChannel}
          onClose={() => setAddingChannel(null)}
        />
      )}
    </section>
  )
}

// ── Channel block (dentro de Meta section) ───────────────────────────────────

function ChannelBlock({
  channel,
  connections,
  onAdd,
  onDelete,
}: {
  channel: "INSTAGRAM" | "FACEBOOK_MESSENGER"
  connections: SocialConnectionDTO[]
  onAdd: () => void
  onDelete: (id: number) => void
}) {
  const meta = CHANNEL_META[channel]

  return (
    <div className="px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <div className={`flex items-center gap-2 font-medium text-sm ${meta.color}`}>
          {meta.icon}
          {meta.label}
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted"
        >
          <Plus className="h-3 w-3" /> Conectar cuenta
        </button>
      </div>

      {connections.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay cuentas de {meta.label} conectadas.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {connections.map(conn => (
            <div
              key={conn.id}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-2.5"
            >
              <div>
                <p className="text-sm font-medium">{conn.displayName ?? meta.label}</p>
                <p className="text-xs text-muted-foreground">ID: {conn.externalId}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                  <Wifi className="h-3 w-3" /> Activo
                </span>
                <button
                  onClick={() => onDelete(conn.id)}
                  className="text-muted-foreground hover:text-destructive"
                  title="Desconectar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Google Calendar section ───────────────────────────────────────────────────

function GoogleCalendarSection() {
  const { data: status } = useGoogleCalendarStatus()
  const connect = useConnectGoogleCalendar()
  const disconnect = useDisconnectGoogleCalendar()

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">Google Calendar</h2>
          <p className="text-xs text-muted-foreground">Sincroniza actividades del CRM con tu calendario personal</p>
        </div>
        {status?.connected ? (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
            <Wifi className="h-3 w-3" /> Conectado
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <WifiOff className="h-3 w-3" /> Sin conectar
          </span>
        )}
      </div>

      <div className="px-6 py-4">
        {status?.connected ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{status.googleEmail}</p>
              <p className="text-xs text-muted-foreground">
                Las actividades nuevas se crean automáticamente como eventos en este calendario.
              </p>
            </div>
            <button
              onClick={() => disconnect.mutate()}
              disabled={disconnect.isPending}
              className="inline-flex items-center gap-1 rounded-md border border-destructive px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Desconectar
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Conectá tu cuenta de Google para sincronizar actividades con Google Calendar.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Cada usuario conecta su propia cuenta. Solo se sincronizan las actividades que vos creás.
              </p>
            </div>
            <button
              onClick={() => connect.mutate()}
              disabled={connect.isPending}
              className="ml-4 shrink-0 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Conectar Google
            </button>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-6 py-3 text-xs text-muted-foreground rounded-b-xl">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Requiere configurar credenciales OAuth en Google Cloud Console.
          URI de redirección: <code className="font-mono">http://localhost:8080/api/integrations/google/callback</code>
        </span>
      </div>
    </section>
  )
}

// ── Email SMTP section ────────────────────────────────────────────────────────

function EmailSection() {
  const { data: config } = useEmailConfig()
  const save = useSaveEmailConfig()
  const testEmail = useTestEmail()
  const [open, setOpen] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const [form, setForm] = useState<EmailConfigRequest>({
    enabled: false, host: "", port: 587, username: "", password: "",
    fromAddress: "", fromName: "", useTls: true,
  })

  const handleOpen = () => {
    if (config) {
      setForm({
        enabled: config.enabled,
        host: config.host ?? "",
        port: config.port ?? 587,
        username: config.username ?? "",
        password: "",
        fromAddress: config.fromAddress ?? "",
        fromName: config.fromName ?? "",
        useTls: config.useTls,
      })
    }
    setTestResult(null)
    setOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(form, { onSuccess: () => setOpen(false) })
  }

  const handleTest = () => {
    testEmail.mutate(undefined, {
      onSuccess: result => setTestResult(result),
    })
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
          <Mail className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">Email (SMTP)</h2>
          <p className="text-xs text-muted-foreground">Envío de emails desde contactos y oportunidades</p>
        </div>
        {config?.enabled && config?.configured ? (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
            <Wifi className="h-3 w-3" /> Activo
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <WifiOff className="h-3 w-3" /> {config?.configured ? "Deshabilitado" : "Sin configurar"}
          </span>
        )}
      </div>

      <div className="px-6 py-4">
        {config?.configured ? (
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <p className="font-medium">{config.host}:{config.port}</p>
              <p className="text-muted-foreground">Desde: {config.fromAddress} · Usuario: {config.username}</p>
            </div>
            <button onClick={handleOpen} className="text-sm text-primary hover:underline">Editar</button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Configurá el servidor SMTP para enviar emails desde el CRM.</p>
            <button
              onClick={handleOpen}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" /> Configurar
            </button>
          </div>
        )}
      </div>

      <Dialog.Root open={open} onOpenChange={o => { if (!o) setOpen(false) }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
            <Dialog.Title className="flex items-center gap-2 text-base font-semibold mb-4">
              <Mail className="h-5 w-5 text-blue-600" /> Configuración SMTP
            </Dialog.Title>
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Servidor SMTP *</label>
                  <input className={inputCls} placeholder="smtp.gmail.com" value={form.host} onChange={e => setForm(p => ({ ...p, host: e.target.value }))} required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Puerto *</label>
                  <input type="number" className={inputCls} value={form.port} onChange={e => setForm(p => ({ ...p, port: Number(e.target.value) }))} required />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Usuario *</label>
                <input type="email" className={inputCls} placeholder="usuario@empresa.com" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Contraseña {config?.hasPassword && <span className="text-muted-foreground font-normal">(dejar vacío para mantener la actual)</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className={inputCls + " pr-10"}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    required={!config?.hasPassword}
                  />
                  <button type="button" className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(s => !s)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Email remitente *</label>
                  <input type="email" className={inputCls} placeholder="crm@empresa.com" value={form.fromAddress} onChange={e => setForm(p => ({ ...p, fromAddress: e.target.value }))} required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Nombre remitente</label>
                  <input className={inputCls} placeholder="Automotora XYZ" value={form.fromName} onChange={e => setForm(p => ({ ...p, fromName: e.target.value }))} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.useTls} onChange={e => setForm(p => ({ ...p, useTls: e.target.checked }))} />
                  Usar TLS/STARTTLS
                </label>
                <label className="flex items-center gap-2 text-sm ml-4">
                  <input type="checkbox" checked={form.enabled} onChange={e => setForm(p => ({ ...p, enabled: e.target.checked }))} />
                  Habilitar envío real
                </label>
              </div>

              {testResult && (
                <div className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${testResult.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                  {testResult.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {testResult.message}
                </div>
              )}

              <div className="flex justify-between gap-2">
                <button type="button" onClick={handleTest} disabled={testEmail.isPending} className="rounded-md border border-border px-3 py-2 text-sm hover:bg-accent disabled:opacity-50">
                  {testEmail.isPending ? "Probando…" : "Probar conexión"}
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">Cancelar</button>
                  <button type="submit" disabled={save.isPending} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                    {save.isPending ? "Guardando…" : "Guardar"}
                  </button>
                </div>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}

// ── SMS Twilio section ────────────────────────────────────────────────────────

function SmsSection() {
  const { data: config } = useSmsConfig()
  const save = useSaveSmsConfig()
  const [open, setOpen] = useState(false)
  const [showToken, setShowToken] = useState(false)

  const [form, setForm] = useState<SmsConfigRequest>({
    enabled: false, accountSid: "", authToken: "", fromNumber: "",
  })

  const handleOpen = () => {
    if (config) {
      setForm({
        enabled: config.enabled,
        accountSid: config.accountSid ?? "",
        authToken: "",
        fromNumber: config.fromNumber ?? "",
      })
    }
    setOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(form, { onSuccess: () => setOpen(false) })
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700">
          <MessageSquare className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">SMS (Twilio)</h2>
          <p className="text-xs text-muted-foreground">Envío de SMS a contactos desde el CRM</p>
        </div>
        {config?.enabled && config?.configured ? (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
            <Wifi className="h-3 w-3" /> Activo
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <WifiOff className="h-3 w-3" /> {config?.configured ? "Deshabilitado" : "Sin configurar"}
          </span>
        )}
      </div>

      <div className="px-6 py-4">
        {config?.configured ? (
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <p className="font-medium">Account SID: {config.accountSid}</p>
              <p className="text-muted-foreground">Número: {config.fromNumber}</p>
            </div>
            <button onClick={handleOpen} className="text-sm text-primary hover:underline">Editar</button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Configurá tu cuenta de Twilio para enviar SMS.</p>
            <button
              onClick={handleOpen}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" /> Configurar
            </button>
          </div>
        )}
      </div>

      <Dialog.Root open={open} onOpenChange={o => { if (!o) setOpen(false) }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
            <Dialog.Title className="flex items-center gap-2 text-base font-semibold mb-4">
              <MessageSquare className="h-5 w-5 text-green-600" /> Configuración Twilio
            </Dialog.Title>
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Account SID *</label>
                <input className={inputCls} placeholder="ACxxxxxxxxxxxxxxxx" value={form.accountSid} onChange={e => setForm(p => ({ ...p, accountSid: e.target.value }))} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Auth Token {config?.hasAuthToken && <span className="text-muted-foreground font-normal">(dejar vacío para mantener el actual)</span>}
                </label>
                <div className="relative">
                  <input
                    type={showToken ? "text" : "password"}
                    className={inputCls + " pr-10 font-mono text-xs"}
                    value={form.authToken}
                    onChange={e => setForm(p => ({ ...p, authToken: e.target.value }))}
                    required={!config?.hasAuthToken}
                  />
                  <button type="button" className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground" onClick={() => setShowToken(s => !s)}>
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Número de teléfono Twilio *</label>
                <input className={inputCls} placeholder="+15005550006" value={form.fromNumber} onChange={e => setForm(p => ({ ...p, fromNumber: e.target.value }))} required />
                <p className="mt-1 text-xs text-muted-foreground">Debe ser un número comprado en Twilio con capacidad SMS.</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.enabled} onChange={e => setForm(p => ({ ...p, enabled: e.target.checked }))} />
                Habilitar envío real de SMS
              </label>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">Cancelar</button>
                <button type="submit" disabled={save.isPending} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                  {save.isPending ? "Guardando…" : "Guardar"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}

// ── Outbound Webhooks section ─────────────────────────────────────────────────

function WebhooksSection() {
  const { data: subscriptions = [] } = useWebhookSubscriptions()
  const deleteWebhook = useDeleteWebhook()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<WebhookSubscription | null>(null)
  const [expandedDeliveries, setExpandedDeliveries] = useState<number | null>(null)

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
          <Webhook className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">Webhooks de salida</h2>
          <p className="text-xs text-muted-foreground">
            Notifica a tu sitio web cuando ocurran eventos en el CRM
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted"
        >
          <Plus className="h-3 w-3" /> Nuevo webhook
        </button>
      </div>

      <div className="divide-y divide-border">
        {subscriptions.length === 0 && !showForm && (
          <p className="px-6 py-5 text-sm text-muted-foreground">
            No hay webhooks configurados. Creá uno para que el CRM notifique a tu sitio web.
          </p>
        )}

        {subscriptions.map(sub => (
          <div key={sub.id}>
            <div className="flex items-center gap-3 px-6 py-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{sub.name}</p>
                <p className="text-xs text-muted-foreground truncate">{sub.url}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {sub.events.map(e => (
                    <span key={e} className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                      {e}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {sub.active ? (
                  <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                    <Wifi className="h-3 w-3" /> Activo
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    <WifiOff className="h-3 w-3" /> Inactivo
                  </span>
                )}
                <button
                  onClick={() => setExpandedDeliveries(expandedDeliveries === sub.id ? null : sub.id)}
                  className="text-muted-foreground hover:text-foreground"
                  title="Ver entregas"
                >
                  {expandedDeliveries === sub.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => { setEditing(sub); setShowForm(true) }}
                  className="text-xs text-primary hover:underline"
                >
                  Editar
                </button>
                <button
                  onClick={() => deleteWebhook.mutate(sub.id)}
                  className="text-muted-foreground hover:text-destructive"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {expandedDeliveries === sub.id && (
              <DeliveryLog subscriptionId={sub.id} />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-6 py-3 text-xs text-muted-foreground rounded-b-xl">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Cada evento firma el payload con HMAC-SHA256. Verificá la cabecera <code className="font-mono">X-CRM-Signature</code> en tu servidor.
        </span>
      </div>

      {showForm && (
        <WebhookFormModal
          existing={editing}
          onClose={() => { setShowForm(false); setEditing(null) }}
        />
      )}
    </section>
  )
}

function DeliveryLog({ subscriptionId }: { subscriptionId: number }) {
  const { data, refetch, isFetching } = useWebhookDeliveries(subscriptionId)
  const deliveries = data?.content ?? []

  return (
    <div className="border-t border-border bg-muted/20 px-6 py-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground">Últimas entregas</p>
        <button onClick={() => refetch()} disabled={isFetching} className="text-muted-foreground hover:text-foreground">
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
        </button>
      </div>
      {deliveries.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin entregas registradas aún.</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {deliveries.slice(0, 10).map(d => (
            <div key={d.id} className="flex items-center gap-3 text-xs">
              <span className={`w-14 shrink-0 font-mono ${d.success ? "text-green-600" : "text-red-600"}`}>
                {d.statusCode ?? "ERR"}
              </span>
              <span className="font-mono text-muted-foreground w-40 shrink-0">{d.eventType}</span>
              <span className="text-muted-foreground">
                {d.attemptCount > 1 && `${d.attemptCount} intentos · `}
                {new Date(d.createdAt).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}
              </span>
              {d.errorMessage && (
                <span className="truncate text-red-500">{d.errorMessage}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function WebhookFormModal({
  existing,
  onClose,
}: {
  existing: WebhookSubscription | null
  onClose: () => void
}) {
  const create = useCreateWebhook()
  const update = useUpdateWebhook()
  const isPending = create.isPending || update.isPending

  const [form, setForm] = useState<WebhookSubscriptionRequest>({
    name: existing?.name ?? "",
    url: existing?.url ?? "",
    secret: "",
    events: existing?.events ?? [],
    active: existing?.active ?? true,
  })

  const toggleEvent = (value: string) => {
    setForm(p => ({
      ...p,
      events: p.events.includes(value)
        ? p.events.filter(e => e !== value)
        : [...p.events, value],
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (existing) {
      update.mutate({ id: existing.id, req: form }, { onSuccess: onClose })
    } else {
      create.mutate(form, { onSuccess: onClose })
    }
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <Dialog.Root open onOpenChange={o => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
          <Dialog.Title className="flex items-center gap-2 text-base font-semibold mb-4">
            <Webhook className="h-5 w-5 text-violet-600" />
            {existing ? "Editar webhook" : "Nuevo webhook"}
          </Dialog.Title>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Nombre *</label>
              <input
                className={inputCls}
                placeholder="Ej: Mi sitio web"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">URL destino *</label>
              <input
                type="url"
                className={inputCls}
                placeholder="https://misitioweb.com/crm-webhook"
                value={form.url}
                onChange={e => setForm(p => ({ ...p, url: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Secret HMAC{" "}
                {existing && <span className="font-normal text-muted-foreground">(vacío = mantener el actual)</span>}
              </label>
              <input
                className={`${inputCls} font-mono text-xs`}
                placeholder={existing ? "••••••••" : "Se genera automáticamente si lo dejás vacío"}
                value={form.secret ?? ""}
                onChange={e => setForm(p => ({ ...p, secret: e.target.value }))}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Usalo para verificar <code className="font-mono">X-CRM-Signature</code> en tu servidor.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Eventos *</label>
              <div className="grid grid-cols-2 gap-2">
                {WEBHOOK_EVENTS.map(ev => (
                  <label key={ev.value} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.events.includes(ev.value)}
                      onChange={() => toggleEvent(ev.value)}
                    />
                    <span className="font-mono text-xs text-muted-foreground">{ev.value}</span>
                  </label>
                ))}
              </div>
              {form.events.length === 0 && (
                <p className="mt-1 text-xs text-destructive">Seleccioná al menos un evento.</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.active}
                onChange={e => setForm(p => ({ ...p, active: e.target.checked }))}
              />
              Webhook activo
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isPending || form.events.length === 0}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isPending ? "Guardando…" : existing ? "Guardar cambios" : "Crear webhook"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ── Add connection modal ──────────────────────────────────────────────────────

function AddConnectionModal({
  channel,
  onClose,
}: {
  channel: "INSTAGRAM" | "FACEBOOK_MESSENGER"
  onClose: () => void
}) {
  const meta = CHANNEL_META[channel]
  const create = useCreateConnection()

  const [displayName, setDisplayName] = useState("")
  const [externalId, setExternalId]   = useState("")
  const [accessToken, setAccessToken] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!externalId.trim() || !accessToken.trim()) return

    const req: CreateConnectionRequest = {
      channel: channel as Channel,
      externalId: externalId.trim(),
      accessToken: accessToken.trim(),
      displayName: displayName.trim() || undefined,
    }

    create.mutate(req, { onSuccess: onClose })
  }

  const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
          <Dialog.Title className={`flex items-center gap-2 text-base font-semibold mb-1 ${meta.color}`}>
            {meta.icon}
            Conectar {meta.label}
          </Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground mb-5">
            {meta.hint}
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Display name */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                Nombre para mostrar <span className="text-muted-foreground font-normal">(opcional)</span>
              </label>
              <input
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder={`Ej: ${meta.label} Automotora`}
                className={inputCls}
              />
            </div>

            {/* External ID */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                {meta.idLabel} <span className="text-destructive">*</span>
              </label>
              <input
                value={externalId}
                onChange={e => setExternalId(e.target.value)}
                placeholder={meta.idPlaceholder}
                className={inputCls}
                required
              />
            </div>

            {/* Access token */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                {meta.tokenLabel} <span className="text-destructive">*</span>
              </label>
              <textarea
                value={accessToken}
                onChange={e => setAccessToken(e.target.value)}
                placeholder={meta.tokenPlaceholder}
                rows={3}
                className={`${inputCls} resize-none font-mono text-xs`}
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                El token se almacena de forma segura y nunca se muestra en pantalla.
              </p>
            </div>

            {create.isError && (
              <p className="text-sm text-destructive">
                Error al guardar la conexión. Verificá los datos e intentá de nuevo.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={create.isPending || !externalId.trim() || !accessToken.trim()}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {create.isPending ? "Guardando..." : "Guardar conexión"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
