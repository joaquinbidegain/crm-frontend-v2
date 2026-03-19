import { useState } from 'react'
import { Trash2, Plus, Loader2, Edit2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import {
  useConnections, useCreateConnection, useDeleteConnection,
  useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate,
  useCannedResponses, useCreateCannedResponse, useUpdateCannedResponse, useDeleteCannedResponse,
} from '../hooks/useWhatsApp'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import type {
  Channel, CreateConnectionRequest, SocialConnectionDTO,
  MessageTemplateDTO, CreateTemplateRequest, CannedResponseDTO, CreateCannedResponseRequest,
} from '../types'

const CHANNEL_OPTIONS: { value: Channel; label: string }[] = [
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'TELEGRAM', label: 'Telegram' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'FACEBOOK_MESSENGER', label: 'Facebook Messenger' },
]

const CHANNEL_COLORS: Record<string, string> = {
  WHATSAPP: 'bg-green-500',
  TELEGRAM: 'bg-blue-500',
  INSTAGRAM: 'bg-pink-500',
  FACEBOOK_MESSENGER: 'bg-blue-700',
}

const EXTERNAL_ID_LABEL: Record<string, string> = {
  WHATSAPP: 'Phone Number ID',
  TELEGRAM: 'Bot Token',
  INSTAGRAM: 'Page ID',
  FACEBOOK_MESSENGER: 'Page ID',
}

const ACCESS_TOKEN_LABEL: Record<string, string> = {
  WHATSAPP: 'Access Token (Bearer)',
  TELEGRAM: 'Bot Token (igual al ID)',
  INSTAGRAM: 'Access Token',
  FACEBOOK_MESSENGER: 'Page Access Token',
}

interface Props {
  open: boolean
  onClose: () => void
  /** Si es true, renderiza el contenido directamente sin Modal wrapper */
  inline?: boolean
  /** Pestañas a mostrar. Por defecto muestra todas. */
  tabs?: SettingsTab[]
}

const emptyForm: CreateConnectionRequest = {
  channel: 'WHATSAPP',
  externalId: '',
  accessToken: '',
  displayName: '',
}

const CATEGORY_OPTIONS = ['UTILITY', 'MARKETING', 'AUTHENTICATION']

type SettingsTab = 'connections' | 'templates' | 'canned'

const ALL_TABS: { value: SettingsTab; label: string }[] = [
  { value: 'connections', label: 'Canales' },
  { value: 'templates', label: 'Plantillas' },
  { value: 'canned', label: 'Resp. rápidas' },
]

export function ChannelSettings({ open, onClose, inline = false, tabs }: Props) {
  const visibleTabs = tabs ? ALL_TABS.filter(t => tabs.includes(t.value)) : ALL_TABS
  const [activeTab, setActiveTab] = useState<SettingsTab>(visibleTabs[0]?.value ?? 'connections')
  const { data: connections = [], isLoading } = useConnections()
  const { mutate: createConnection, isPending: isCreating } = useCreateConnection()
  const { mutate: deleteConnection, isPending: isDeleting } = useDeleteConnection()

  // Templates state
  const { data: templates = [] } = useTemplates()
  const { mutate: createTemplate, isPending: isCreatingTemplate } = useCreateTemplate()
  const { mutate: updateTemplate, isPending: isUpdatingTemplate } = useUpdateTemplate()
  const { mutate: deleteTemplate } = useDeleteTemplate()
  const [templateForm, setTemplateForm] = useState<CreateTemplateRequest>({ channel: 'WHATSAPP', name: '', content: '', category: 'UTILITY', language: 'es' })
  const [showTemplateForm, setShowTemplateForm] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplateDTO | null>(null)

  // Canned responses state
  const { data: cannedResponses = [] } = useCannedResponses()
  const { mutate: createCanned, isPending: isCreatingCanned } = useCreateCannedResponse()
  const { mutate: updateCanned, isPending: isUpdatingCanned } = useUpdateCannedResponse()
  const { mutate: deleteCanned } = useDeleteCannedResponse()
  const [cannedForm, setCannedForm] = useState<CreateCannedResponseRequest>({ shortcut: '', title: '', content: '' })
  const [showCannedForm, setShowCannedForm] = useState(false)
  const [editingCanned, setEditingCanned] = useState<CannedResponseDTO | null>(null)

  const [form, setForm] = useState<CreateConnectionRequest>(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<SocialConnectionDTO | null>(null)
  const [errors, setErrors] = useState<Partial<CreateConnectionRequest>>({})

  function updateField<K extends keyof CreateConnectionRequest>(
    key: K,
    value: CreateConnectionRequest[K]
  ) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  function validate(): boolean {
    const e: Partial<CreateConnectionRequest> = {}
    if (!form.externalId.trim()) e.externalId = 'Requerido'
    if (!form.accessToken.trim()) e.accessToken = 'Requerido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    createConnection(
      { ...form, displayName: form.displayName?.trim() || undefined },
      {
        onSuccess: () => {
          setForm(emptyForm)
          setShowForm(false)
        },
      }
    )
  }

  function handleTemplateSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editingTemplate) {
      updateTemplate({ id: editingTemplate.id, req: templateForm }, {
        onSuccess: () => { setEditingTemplate(null); setShowTemplateForm(false) },
      })
    } else {
      createTemplate(templateForm, {
        onSuccess: () => { setTemplateForm({ channel: 'WHATSAPP', name: '', content: '', category: 'UTILITY', language: 'es' }); setShowTemplateForm(false) },
      })
    }
  }

  function handleCannedSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editingCanned) {
      updateCanned({ id: editingCanned.id, req: cannedForm }, {
        onSuccess: () => { setEditingCanned(null); setShowCannedForm(false) },
      })
    } else {
      createCanned(cannedForm, {
        onSuccess: () => { setCannedForm({ shortcut: '', title: '', content: '' }); setShowCannedForm(false) },
      })
    }
  }

  const content = (
    <div className="space-y-4">

          {/* Tabs de navegación */}
          <div className="flex gap-1 border-b border-border pb-2">
            {visibleTabs.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setActiveTab(value)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* === TAB: CANALES === */}
          {activeTab === 'connections' && (
          <>
          {/* Lista de conexiones */}
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Cargando...</p>
          ) : connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay canales conectados.</p>
          ) : (
            <ul className="space-y-2">
              {connections.map(conn => (
                <li
                  key={conn.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-5 w-8 shrink-0 items-center justify-center rounded text-[10px] font-bold text-white ${CHANNEL_COLORS[conn.channel]}`}
                    >
                      {conn.channel.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {conn.displayName || conn.externalId}
                      </p>
                      {conn.displayName && (
                        <p className="text-xs text-muted-foreground truncate">{conn.externalId}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setConfirmDelete(conn)}
                    disabled={isDeleting}
                    className="ml-3 shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                    aria-label="Desconectar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-border pt-3">
            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Plus className="h-4 w-4" />
                Agregar canal
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <p className="text-sm font-semibold">Nuevo canal</p>

                {/* Canal */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Canal
                  </label>
                  <select
                    value={form.channel}
                    onChange={e => updateField('channel', e.target.value as Channel)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {CHANNEL_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                {/* External ID */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    {EXTERNAL_ID_LABEL[form.channel]}
                  </label>
                  <input
                    type="text"
                    value={form.externalId}
                    onChange={e => updateField('externalId', e.target.value)}
                    placeholder={form.channel === 'WHATSAPP' ? '123456789012345' : ''}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.externalId && (
                    <p className="mt-1 text-xs text-destructive">{errors.externalId}</p>
                  )}
                </div>

                {/* Access Token */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    {ACCESS_TOKEN_LABEL[form.channel]}
                  </label>
                  <input
                    type="password"
                    value={form.accessToken}
                    onChange={e => updateField('accessToken', e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.accessToken && (
                    <p className="mt-1 text-xs text-destructive">{errors.accessToken}</p>
                  )}
                </div>

                {/* Display Name */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Nombre para mostrar <span className="font-normal">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.displayName}
                    onChange={e => updateField('displayName', e.target.value)}
                    placeholder="Ej: Soporte CRM"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {isCreating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setForm(emptyForm); setErrors({}) }}
                    className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
          </> // end TAB connections
          )}

          {/* === TAB: PLANTILLAS === */}
          {activeTab === 'templates' && (
            <div className="space-y-3">
              <div className="max-h-64 overflow-y-auto space-y-2">
                {templates.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No hay plantillas creadas.</p>
                ) : (
                  templates.map(t => (
                    <div key={t.id} className="flex items-start justify-between rounded-md border border-border px-3 py-2 gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{t.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{t.content}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{t.category} · {t.language} · {t.variableCount} vars</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { setEditingTemplate(t); setTemplateForm({ channel: t.channel, name: t.name, content: t.content, category: t.category, language: t.language }); setShowTemplateForm(true) }} className="rounded p-1 text-muted-foreground hover:bg-accent"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={() => deleteTemplate(t.id)} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {!showTemplateForm ? (
                <button onClick={() => { setEditingTemplate(null); setShowTemplateForm(true) }} className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <Plus className="h-4 w-4" /> Nueva plantilla
                </button>
              ) : (
                <form onSubmit={handleTemplateSubmit} className="space-y-2 border-t border-border pt-3">
                  <p className="text-sm font-semibold">{editingTemplate ? 'Editar plantilla' : 'Nueva plantilla'}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Canal</label>
                      <select value={templateForm.channel} onChange={e => setTemplateForm(p => ({ ...p, channel: e.target.value as Channel }))} className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring">
                        {['WHATSAPP', 'TELEGRAM', 'INSTAGRAM', 'FACEBOOK_MESSENGER'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Categoría</label>
                      <select value={templateForm.category} onChange={e => setTemplateForm(p => ({ ...p, category: e.target.value }))} className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring">
                        {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Nombre (Meta template name)</label>
                    <input type="text" value={templateForm.name} onChange={e => setTemplateForm(p => ({ ...p, name: e.target.value }))} required placeholder="bienvenida_nuevo_lead" className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Contenido (usa {`{{1}}`}, {`{{2}}`}… para variables)</label>
                    <textarea value={templateForm.content} onChange={e => setTemplateForm(p => ({ ...p, content: e.target.value }))} required rows={3} placeholder={`Hola {{1}}, gracias por contactarnos. Tu número es {{2}}.`} className="w-full resize-none rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={isCreatingTemplate || isUpdatingTemplate} className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                      {(isCreatingTemplate || isUpdatingTemplate) && <Loader2 className="h-3 w-3 animate-spin" />}
                      {editingTemplate ? 'Actualizar' : 'Crear'}
                    </button>
                    <button type="button" onClick={() => { setShowTemplateForm(false); setEditingTemplate(null) }} className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent">Cancelar</button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* === TAB: RESPUESTAS RÁPIDAS === */}
          {activeTab === 'canned' && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Escribe <strong>/shortcut</strong> en el chat para insertar la respuesta.</p>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {cannedResponses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No hay respuestas rápidas.</p>
                ) : (
                  cannedResponses.map(cr => (
                    <div key={cr.id} className="flex items-start justify-between rounded-md border border-border px-3 py-2 gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-semibold text-primary">/{cr.shortcut}</p>
                        <p className="text-sm font-medium">{cr.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{cr.content}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { setEditingCanned(cr); setCannedForm({ shortcut: cr.shortcut, title: cr.title, content: cr.content }); setShowCannedForm(true) }} className="rounded p-1 text-muted-foreground hover:bg-accent"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button onClick={() => deleteCanned(cr.id)} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {!showCannedForm ? (
                <button onClick={() => { setEditingCanned(null); setShowCannedForm(true) }} className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <Plus className="h-4 w-4" /> Nueva respuesta rápida
                </button>
              ) : (
                <form onSubmit={handleCannedSubmit} className="space-y-2 border-t border-border pt-3">
                  <p className="text-sm font-semibold">{editingCanned ? 'Editar respuesta' : 'Nueva respuesta rápida'}</p>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Atajo (sin /)</label>
                    <input type="text" value={cannedForm.shortcut} onChange={e => setCannedForm(p => ({ ...p, shortcut: e.target.value.toLowerCase().replace(/\s/g, '') }))} required placeholder="precio" className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Título (descripción interna)</label>
                    <input type="text" value={cannedForm.title} onChange={e => setCannedForm(p => ({ ...p, title: e.target.value }))} required placeholder="Información de precios" className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Mensaje completo</label>
                    <textarea value={cannedForm.content} onChange={e => setCannedForm(p => ({ ...p, content: e.target.value }))} required rows={3} placeholder="Nuestros precios son..." className="w-full resize-none rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={isCreatingCanned || isUpdatingCanned} className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                      {(isCreatingCanned || isUpdatingCanned) && <Loader2 className="h-3 w-3 animate-spin" />}
                      {editingCanned ? 'Actualizar' : 'Crear'}
                    </button>
                    <button type="button" onClick={() => { setShowCannedForm(false); setEditingCanned(null) }} className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent">Cancelar</button>
                  </div>
                </form>
              )}
            </div>
          )}

    </div>
  )

  return (
    <>
      {inline ? content : <Modal open={open} onClose={onClose} title="Configuración">{content}</Modal>}

      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={v => !v && setConfirmDelete(null)}
        title="Desconectar canal"
        description={`¿Desactivar la conexión "${confirmDelete?.displayName || confirmDelete?.externalId}"? Los mensajes existentes se conservan.`}
        onConfirm={() => {
          if (confirmDelete) {
            deleteConnection(confirmDelete.id, { onSuccess: () => setConfirmDelete(null) })
          }
        }}
        variant="destructive"
      />
    </>
  )
}
