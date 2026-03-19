import { useState } from "react"
import { Plus, Pencil, Trash2, Phone, Mail, Users, FileText, MoreHorizontal } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useActivities,
  useCreateActivity,
  useUpdateActivity,
  useDeleteActivity,
} from "@/features/activities/hooks/useActivities"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { Pagination } from "@/components/ui/Pagination"
import { ActivityForm } from "@/features/activities/components/ActivityForm"
import { usePagination } from "@/hooks/usePagination"
import type { ActivityRequest, ActivityType } from "@/types/activity"

const TYPE_FILTERS: { value: ActivityType | "ALL"; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "CALL", label: "Llamada" },
  { value: "EMAIL", label: "Email" },
  { value: "MEETING", label: "Reunión" },
  { value: "NOTE", label: "Nota" },
  { value: "OTHER", label: "Otro" },
]

const TYPE_ICONS: Record<ActivityType, React.ReactNode> = {
  CALL: <Phone className="h-4 w-4" />,
  EMAIL: <Mail className="h-4 w-4" />,
  MEETING: <Users className="h-4 w-4" />,
  NOTE: <FileText className="h-4 w-4" />,
  OTHER: <MoreHorizontal className="h-4 w-4" />,
}

export function Activities() {
  const [typeFilter, setTypeFilter] = useState<ActivityType | "ALL">("ALL")
  const [showCreate, setShowCreate] = useState(false)
  const [editActivity, setEditActivity] = useState<{ id: number; data: ActivityRequest } | null>(
    null
  )
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const { page, size, setPage } = usePagination(0, 20)

  const { data, isLoading, error, refetch } = useActivities({ page, size })
  const createActivity = useCreateActivity()
  const updateActivity = useUpdateActivity()
  const deleteActivity = useDeleteActivity()

  const allActivities = data?.content ?? []
  const totalPages = data?.totalPages ?? 0
  const activities =
    typeFilter === "ALL" ? allActivities : allActivities.filter((a) => a.type === typeFilter)

  const handleCreate = (formData: ActivityRequest) => {
    createActivity.mutate(formData, { onSuccess: () => setShowCreate(false) })
  }

  const handleUpdate = (formData: ActivityRequest) => {
    if (!editActivity) return
    updateActivity.mutate(
      { id: editActivity.id, data: formData },
      { onSuccess: () => setEditActivity(null) }
    )
  }

  const handleDelete = () => {
    if (deleteId === null) return
    deleteActivity.mutate(deleteId)
    setDeleteId(null)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Actividades</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Registrar actividad
        </button>
      </div>

      {/* Type filter chips */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setTypeFilter(f.value)}
            className={`rounded-full px-3 py-1 text-sm ${
              typeFilter === f.value
                ? "bg-primary text-primary-foreground"
                : "border border-border hover:bg-accent"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <ErrorMessage message="No se pudieron cargar las actividades." onRetry={() => refetch()} />
      ) : activities.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          {typeFilter !== "ALL" ? "No hay actividades de este tipo." : "No hay actividades."}
        </p>
      ) : (
        <>
        <ul className="space-y-2">
          {activities.map((a) => (
            <li
              key={a.id}
              className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"
            >
              <span className="mt-0.5 shrink-0 text-muted-foreground">
                {TYPE_ICONS[a.type]}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{a.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(a.activityDate), "dd MMM yyyy HH:mm", { locale: es })}
                  {a.contact && ` · ${a.contact.fullName}`}
                  {a.company && ` · ${a.company.name}`}
                  {a.opportunity && ` · ${a.opportunity.title}`}
                </p>
                {a.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setEditActivity({
                      id: a.id,
                      data: {
                        type: a.type,
                        subject: a.subject,
                        activityDate: a.activityDate,
                        description: a.description,
                        duration: a.duration,
                        contactId: a.contact?.id,
                        companyId: a.company?.id,
                        opportunityId: a.opportunity?.id,
                      },
                    })
                  }
                  className="rounded p-1 hover:bg-accent"
                  title="Editar"
                >
                  <Pencil className="h-4 w-4 text-muted-foreground" />
                </button>
                <button
                  onClick={() => setDeleteId(a.id)}
                  className="rounded p-1 hover:bg-accent"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Registrar actividad"
      >
        <ActivityForm onSubmit={handleCreate} isLoading={createActivity.isPending} />
      </Modal>

      <Modal
        open={editActivity !== null}
        onClose={() => setEditActivity(null)}
        title="Editar actividad"
      >
        {editActivity && (
          <ActivityForm
            defaultValues={editActivity.data}
            onSubmit={handleUpdate}
            isLoading={updateActivity.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Eliminar actividad"
        description="¿Seguro que deseas eliminar esta actividad? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
