import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import * as Tabs from "@radix-ui/react-tabs"
import { ArrowLeft, Edit, Trash2, Plus, Mail, MessageSquare } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useContact,
  useUpdateContact,
  useDeleteContact,
  useContactTimeline,
} from "@/features/contacts/hooks/useContacts"
import {
  useActivitiesByContact,
  useCreateActivity,
} from "@/features/activities/hooks/useActivities"
import { useTasksByContact, useCreateTask } from "@/features/tasks/hooks/useTasks"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { ContactForm } from "@/features/contacts/components/ContactForm"
import { NoteSection } from "@/features/notes/components/NoteSection"
import { ActivityForm } from "@/features/activities/components/ActivityForm"
import { TaskForm } from "@/features/tasks/components/TaskForm"
import { ComposeEmailModal } from "@/features/communications/components/ComposeEmailModal"
import { ComposeSmsModal } from "@/features/communications/components/ComposeSmsModal"
import { MessageHistory } from "@/features/communications/components/MessageHistory"
import type { ContactRequest } from "@/types/contact"
import type { ActivityRequest } from "@/types/activity"
import type { TaskRequest } from "@/types/task"

const ACTIVITY_LABELS: Record<string, string> = {
  CALL: "Llamada",
  EMAIL: "Email",
  MEETING: "Reunión",
  NOTE: "Nota",
  OTHER: "Otro",
  WHATSAPP: "WhatsApp",
}

const ACTIVITY_ICONS: Record<string, string> = {
  CALL: "📞",
  EMAIL: "✉️",
  MEETING: "🤝",
  NOTE: "📝",
  OTHER: "📌",
  WHATSAPP: "💬",
}

const ACTIVITY_COLORS: Record<string, string> = {
  CALL: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20",
  EMAIL: "border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20",
  MEETING: "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20",
  NOTE: "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20",
  WHATSAPP: "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20",
  OTHER: "border-border bg-card",
}

const TASK_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendiente",
  IN_PROGRESS: "En progreso",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
}

const TASK_STATUS_VARIANT: Record<string, "muted" | "warning" | "success" | "danger"> = {
  PENDING: "muted",
  IN_PROGRESS: "warning",
  COMPLETED: "success",
  CANCELLED: "danger",
}

export function ContactDetail() {
  const { id } = useParams<{ id: string }>()
  const contactId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showAddActivity, setShowAddActivity] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [showSms, setShowSms] = useState(false)

  const { data, isLoading, error, refetch } = useContact(contactId)
  const { data: timeline = [] } = useContactTimeline(contactId)
  const { data: activitiesData } = useActivitiesByContact(contactId)
  const activities = activitiesData?.content ?? []
  const { data: tasksData } = useTasksByContact(contactId)
  const tasks = tasksData?.content ?? []

  const updateContact = useUpdateContact()
  const deleteContact = useDeleteContact()
  const createActivity = useCreateActivity()
  const createTask = useCreateTask()

  if (!Number.isFinite(contactId)) {
    return (
      <div>
        <p className="text-destructive">ID de contacto no válido.</p>
        <Link to="/contacts" className="text-primary hover:underline">
          Volver a contactos
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !data) {
    return <ErrorMessage message="No se pudo cargar el contacto." onRetry={() => refetch()} />
  }

  const handleUpdate = (formData: ContactRequest) => {
    updateContact.mutate(
      { id: contactId, data: formData },
      { onSuccess: () => setShowEdit(false) }
    )
  }

  const handleDelete = () => {
    deleteContact.mutate(contactId, {
      onSuccess: () => navigate("/contacts"),
    })
  }

  const handleCreateActivity = (formData: ActivityRequest) => {
    createActivity.mutate(
      { ...formData, contactId },
      { onSuccess: () => setShowAddActivity(false) }
    )
  }

  const handleCreateTask = (formData: TaskRequest) => {
    createTask.mutate(
      { ...formData, contactId },
      { onSuccess: () => setShowAddTask(false) }
    )
  }

  return (
    <div>
      <Link
        to="/contacts"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Contactos
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{data.fullName}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowEmail(true)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </button>
          <button
            onClick={() => setShowSms(true)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            SMS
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
            className="inline-flex items-center gap-1 rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>
        </div>
      </div>

      <Tabs.Root defaultValue="info">
        <Tabs.List className="mb-4 flex border-b border-border">
          {[
            { value: "info", label: "Información" },
            { value: "activities", label: "Actividades" },
            { value: "tasks", label: "Tareas" },
            { value: "notes", label: "Notas" },
            { value: "messages", label: "Mensajes" },
            { value: "timeline", label: "Timeline" },
          ].map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className="px-4 py-2 text-sm text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="info">
          <div className="rounded-lg border border-border bg-card p-6">
            <dl className="grid gap-3 sm:grid-cols-2">
              {data.email && (
                <>
                  <dt className="text-sm text-muted-foreground">Email</dt>
                  <dd className="text-sm">{data.email}</dd>
                </>
              )}
              {data.phone && (
                <>
                  <dt className="text-sm text-muted-foreground">Teléfono</dt>
                  <dd className="text-sm">{data.phone}</dd>
                </>
              )}
              {data.position && (
                <>
                  <dt className="text-sm text-muted-foreground">Cargo</dt>
                  <dd className="text-sm">{data.position}</dd>
                </>
              )}
              {data.companyName && (
                <>
                  <dt className="text-sm text-muted-foreground">Empresa</dt>
                  <dd className="text-sm">
                    {data.companyId ? (
                      <Link
                        to={`/companies/${data.companyId}`}
                        className="text-primary hover:underline"
                      >
                        {data.companyName}
                      </Link>
                    ) : (
                      data.companyName
                    )}
                  </dd>
                </>
              )}
              <dt className="text-sm text-muted-foreground">Creado</dt>
              <dd className="text-sm">
                {format(new Date(data.createdAt), "dd MMM yyyy", { locale: es })}
              </dd>
            </dl>
          </div>
        </Tabs.Content>

        <Tabs.Content value="activities">
          <div className="mb-3 flex justify-end">
            <button
              onClick={() => setShowAddActivity(true)}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Actividad
            </button>
          </div>
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay actividades registradas.</p>
          ) : (
            <ul className="space-y-2">
              {activities.map((a) => (
                <li key={a.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{a.subject}</span>
                    <span className="text-xs text-muted-foreground">
                      {ACTIVITY_LABELS[a.type] ?? a.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {format(new Date(a.activityDate), "dd MMM yyyy HH:mm", { locale: es })}
                  </p>
                  {a.description && <p className="mt-1 text-sm">{a.description}</p>}
                </li>
              ))}
            </ul>
          )}
        </Tabs.Content>

        <Tabs.Content value="tasks">
          <div className="mb-3 flex justify-end">
            <button
              onClick={() => setShowAddTask(true)}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Tarea
            </button>
          </div>
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay tareas registradas.</p>
          ) : (
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li key={t.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-medium ${t.isOverdue ? "text-destructive" : ""}`}>
                      {t.title}
                    </span>
                    <Badge variant={TASK_STATUS_VARIANT[t.status] ?? "muted"}>
                      {TASK_STATUS_LABELS[t.status] ?? t.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    {t.dueDate && (
                      <span>
                        Vence: {format(new Date(t.dueDate), "dd MMM yyyy", { locale: es })}
                      </span>
                    )}
                    {t.assignedTo && <span>· {t.assignedTo.fullName}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tabs.Content>

        <Tabs.Content value="notes">
          <NoteSection contactId={contactId} />
        </Tabs.Content>

        <Tabs.Content value="messages">
          <MessageHistory entityType="CONTACT" entityId={contactId} />
        </Tabs.Content>

        <Tabs.Content value="timeline">
          {timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
          ) : (
            <ul className="space-y-2">
              {(timeline as any[]).map((item, i) => {
                const activityType = item.metadata?.activityType as string | undefined
                const icon = activityType ? (ACTIVITY_ICONS[activityType] ?? "📌") : (item.type === "TASK" ? "✅" : item.type === "NOTE" ? "📝" : "📌")
                const colorClass = activityType ? (ACTIVITY_COLORS[activityType] ?? ACTIVITY_COLORS.OTHER) : "border-border bg-card"
                const typeLabel = activityType ? (ACTIVITY_LABELS[activityType] ?? activityType) : (TASK_STATUS_LABELS[item.metadata?.status] ?? item.type)
                const itemDate = item.date ?? item.timestamp ?? item.createdAt

                return (
                  <li key={i} className={`rounded-lg border p-4 ${colorClass}`}>
                    <div className="flex items-start gap-3">
                      <span className="text-lg leading-none mt-0.5">{icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {typeLabel}
                          </span>
                          {item.metadata?.status && item.type === "TASK" && (
                            <Badge variant={TASK_STATUS_VARIANT[item.metadata.status] ?? "muted"} className="text-[10px]">
                              {TASK_STATUS_LABELS[item.metadata.status] ?? item.metadata.status}
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-medium">{item.title}</p>
                        {item.description && (
                          <p className="mt-1 text-sm text-muted-foreground line-clamp-3">{item.description}</p>
                        )}
                        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                          {itemDate && (
                            <span>{format(new Date(itemDate), "dd MMM yyyy HH:mm", { locale: es })}</span>
                          )}
                          {item.createdByName && (
                            <span className="flex items-center gap-1">
                              <span className="h-3.5 w-3.5 rounded-full bg-muted inline-block" />
                              {item.createdByName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Tabs.Content>
      </Tabs.Root>

      {/* Add Activity Modal */}
      <Modal open={showAddActivity} onClose={() => setShowAddActivity(false)} title="Nueva actividad">
        <ActivityForm
          defaultValues={{ contactId }}
          onSubmit={handleCreateActivity}
          isLoading={createActivity.isPending}
        />
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Nueva tarea">
        <TaskForm
          defaultValues={{ contactId }}
          onSubmit={handleCreateTask}
          isLoading={createTask.isPending}
        />
      </Modal>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar contacto">
        <ContactForm
          defaultValues={{
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            position: data.position,
            companyId: data.companyId,
          }}
          onSubmit={handleUpdate}
          isLoading={updateContact.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={(open) => !open && setShowDelete(false)}
        title="Eliminar contacto"
        description={`¿Seguro que deseas eliminar "${data.fullName}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />

      <ComposeEmailModal
        open={showEmail}
        onClose={() => setShowEmail(false)}
        entityType="CONTACT"
        entityId={contactId}
        defaultTo={data.email}
        defaultSubject={`Contacto: ${data.fullName}`}
      />

      <ComposeSmsModal
        open={showSms}
        onClose={() => setShowSms(false)}
        entityType="CONTACT"
        entityId={contactId}
        defaultTo={data.phone ?? ""}
      />
    </div>
  )
}
