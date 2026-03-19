import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import * as Tabs from "@radix-ui/react-tabs"
import { ArrowLeft, Edit, Trash2, Plus } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useCompany,
  useUpdateCompany,
  useDeleteCompany,
  useCompanyTimeline,
} from "@/features/companies/hooks/useCompanies"
import { useContactsByCompany } from "@/features/contacts/hooks/useContacts"
import {
  useActivitiesByCompany,
  useCreateActivity,
} from "@/features/activities/hooks/useActivities"
import { useTasksByCompany, useCreateTask } from "@/features/tasks/hooks/useTasks"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { CompanyForm } from "@/features/companies/components/CompanyForm"
import { NoteSection } from "@/features/notes/components/NoteSection"
import { ActivityForm } from "@/features/activities/components/ActivityForm"
import { TaskForm } from "@/features/tasks/components/TaskForm"
import type { CompanyRequest } from "@/types/company"
import type { ActivityRequest } from "@/types/activity"
import type { TaskRequest } from "@/types/task"

const ACTIVITY_LABELS: Record<string, string> = {
  CALL: "Llamada",
  EMAIL: "Email",
  MEETING: "Reunión",
  NOTE: "Nota",
  OTHER: "Otro",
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

export function CompanyDetail() {
  const { id } = useParams<{ id: string }>()
  const companyId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showAddActivity, setShowAddActivity] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)

  const { data, isLoading, error, refetch } = useCompany(companyId)
  const { data: contactsData } = useContactsByCompany(companyId)
  const contacts = contactsData?.content ?? []
  const { data: timeline = [] } = useCompanyTimeline(companyId)
  const { data: activitiesData } = useActivitiesByCompany(companyId)
  const activities = activitiesData?.content ?? []
  const { data: tasksData } = useTasksByCompany(companyId)
  const tasks = tasksData?.content ?? []

  const updateCompany = useUpdateCompany()
  const deleteCompany = useDeleteCompany()
  const createActivity = useCreateActivity()
  const createTask = useCreateTask()

  if (!Number.isFinite(companyId)) {
    return (
      <div>
        <p className="text-destructive">ID de empresa no válido.</p>
        <Link to="/companies" className="text-primary hover:underline">
          Volver a empresas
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
    return <ErrorMessage message="No se pudo cargar la empresa." onRetry={() => refetch()} />
  }

  const handleUpdate = (formData: CompanyRequest) => {
    updateCompany.mutate({ id: companyId, data: formData }, { onSuccess: () => setShowEdit(false) })
  }

  const handleDelete = () => {
    deleteCompany.mutate(companyId, {
      onSuccess: () => navigate("/companies"),
    })
  }

  const handleCreateActivity = (formData: ActivityRequest) => {
    createActivity.mutate(
      { ...formData, companyId },
      { onSuccess: () => setShowAddActivity(false) }
    )
  }

  const handleCreateTask = (formData: TaskRequest) => {
    createTask.mutate(
      { ...formData, companyId },
      { onSuccess: () => setShowAddTask(false) }
    )
  }

  return (
    <div>
      <Link
        to="/companies"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Empresas
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{data.name}</h1>
        <div className="flex gap-2">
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
            { value: "contacts", label: "Contactos" },
            { value: "activities", label: "Actividades" },
            { value: "tasks", label: "Tareas" },
            { value: "notes", label: "Notas" },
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
              {data.industry && (
                <>
                  <dt className="text-sm text-muted-foreground">Industria</dt>
                  <dd className="text-sm">{data.industry}</dd>
                </>
              )}
              {data.size && (
                <>
                  <dt className="text-sm text-muted-foreground">Tamaño</dt>
                  <dd className="text-sm">{data.size}</dd>
                </>
              )}
              {data.phone && (
                <>
                  <dt className="text-sm text-muted-foreground">Teléfono</dt>
                  <dd className="text-sm">{data.phone}</dd>
                </>
              )}
              {data.address && (
                <>
                  <dt className="text-sm text-muted-foreground">Dirección</dt>
                  <dd className="text-sm">{data.address}</dd>
                </>
              )}
              {data.website && (
                <>
                  <dt className="text-sm text-muted-foreground">Web</dt>
                  <dd className="text-sm">
                    <a
                      href={data.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {data.website}
                    </a>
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

        <Tabs.Content value="contacts">
          {contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay contactos asociados.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
              {contacts.map((c) => (
                <li key={c.id}>
                  <Link to={`/contacts/${c.id}`} className="block px-4 py-3 hover:bg-accent">
                    <span className="font-medium">{c.fullName}</span>
                    {c.email && (
                      <span className="ml-2 text-sm text-muted-foreground">{c.email}</span>
                    )}
                    {c.position && (
                      <span className="ml-2 text-sm text-muted-foreground">· {c.position}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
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
          <NoteSection companyId={companyId} />
        </Tabs.Content>

        <Tabs.Content value="timeline">
          {timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
          ) : (
            <ul className="space-y-2">
              {(timeline as any[]).map((item, i) => (
                <li key={i} className="rounded-lg border border-border bg-card p-4">
                  <p className="text-sm">
                    {item.description ?? item.type ?? JSON.stringify(item)}
                  </p>
                  {item.timestamp && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(item.timestamp), "dd MMM yyyy HH:mm", { locale: es })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Tabs.Content>
      </Tabs.Root>

      {/* Add Activity Modal */}
      <Modal open={showAddActivity} onClose={() => setShowAddActivity(false)} title="Nueva actividad">
        <ActivityForm
          defaultValues={{ companyId }}
          onSubmit={handleCreateActivity}
          isLoading={createActivity.isPending}
        />
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Nueva tarea">
        <TaskForm
          defaultValues={{ companyId }}
          onSubmit={handleCreateTask}
          isLoading={createTask.isPending}
        />
      </Modal>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar empresa">
        <CompanyForm
          defaultValues={{
            name: data.name,
            industry: data.industry,
            size: data.size,
            phone: data.phone,
            website: data.website,
            address: data.address,
          }}
          onSubmit={handleUpdate}
          isLoading={updateCompany.isPending}
        />
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={(open) => !open && setShowDelete(false)}
        title="Eliminar empresa"
        description={`¿Seguro que deseas eliminar "${data.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
