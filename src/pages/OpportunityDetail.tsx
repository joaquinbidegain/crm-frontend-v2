import { useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import * as Tabs from "@radix-ui/react-tabs"
import { ArrowLeft, Edit, Trash2, Plus } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useOpportunity,
  useDeleteOpportunity,
  useMoveOpportunityToStage,
  useCloseOpportunity,
  useUpdateOpportunity,
} from "@/features/opportunities/hooks/useOpportunities"
import { usePipelineStages } from "@/features/opportunities/hooks/usePipelineStages"
import { useActivitiesByOpportunity, useCreateActivity } from "@/features/activities/hooks/useActivities"
import { useTasksByOpportunity, useCreateTask } from "@/features/tasks/hooks/useTasks"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { NoteSection } from "@/features/notes/components/NoteSection"
import { OpportunityForm } from "@/features/opportunities/components/OpportunityForm"
import { ActivityForm } from "@/features/activities/components/ActivityForm"
import { TaskForm } from "@/features/tasks/components/TaskForm"
import type { OpportunityRequest } from "@/types/opportunity"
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

export function OpportunityDetail() {
  const { id } = useParams<{ id: string }>()
  const opportunityId = id ? Number(id) : NaN
  const navigate = useNavigate()

  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showMove, setShowMove] = useState(false)
  const [showClose, setShowClose] = useState(false)
  const [showAddActivity, setShowAddActivity] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [moveStageId, setMoveStageId] = useState<number | "">("")
  const [closeWon, setCloseWon] = useState(true)
  const [closeDate, setCloseDate] = useState(new Date().toISOString().slice(0, 10))
  const [closeLostReason, setCloseLostReason] = useState("")

  const { data: opp, isLoading, error, refetch } = useOpportunity(opportunityId)
  const { data: stages = [] } = usePipelineStages()
  const { data: activitiesData } = useActivitiesByOpportunity(opportunityId)
  const activities = activitiesData?.content ?? []
  const { data: tasksData } = useTasksByOpportunity(opportunityId)
  const tasks = tasksData?.content ?? []

  const updateOpp = useUpdateOpportunity()
  const deleteOpp = useDeleteOpportunity()
  const moveStage = useMoveOpportunityToStage()
  const closeOpp = useCloseOpportunity()
  const createActivity = useCreateActivity()
  const createTask = useCreateTask()

  if (!Number.isFinite(opportunityId)) {
    return <p className="text-destructive">ID de oportunidad inválido.</p>
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !opp) {
    return <ErrorMessage message="No se pudo cargar la oportunidad." onRetry={() => refetch()} />
  }

  const handleMove = () => {
    if (!moveStageId) return
    moveStage.mutate(
      { id: opportunityId, stageId: Number(moveStageId) },
      { onSuccess: () => setShowMove(false) }
    )
  }

  const handleClose = () => {
    closeOpp.mutate(
      {
        id: opportunityId,
        won: closeWon,
        actualCloseDate: closeDate,
        lostReason: !closeWon ? closeLostReason : undefined,
      },
      { onSuccess: () => setShowClose(false) }
    )
  }

  const handleUpdate = (data: OpportunityRequest) => {
    updateOpp.mutate({ id: opportunityId, data }, { onSuccess: () => setShowEdit(false) })
  }

  const handleDelete = () => {
    deleteOpp.mutate(opportunityId, {
      onSuccess: () => navigate("/opportunities"),
    })
  }

  const handleCreateActivity = (data: ActivityRequest) => {
    createActivity.mutate(
      { ...data, opportunityId },
      { onSuccess: () => setShowAddActivity(false) }
    )
  }

  const handleCreateTask = (data: TaskRequest) => {
    createTask.mutate(
      { ...data, opportunityId },
      { onSuccess: () => setShowAddTask(false) }
    )
  }

  const stageColor = opp.currentStageColor ?? "#6b7280"

  return (
    <div>
      <Link
        to="/opportunities"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Oportunidades
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{opp.title}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {opp.companyName && (
              <Link to={`/companies/${opp.companyId}`} className="text-primary hover:underline">
                {opp.companyName}
              </Link>
            )}
            {opp.primaryContactName && (
              <>
                <span>·</span>
                <Link
                  to={`/contacts/${opp.primaryContactId}`}
                  className="text-primary hover:underline"
                >
                  {opp.primaryContactName}
                </Link>
              </>
            )}
            {opp.assignedToName && (
              <>
                <span>·</span>
                <span>Asignado: {opp.assignedToName}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {opp.currentStageName && (
            <Badge variant="muted" className="text-white" style={{ backgroundColor: stageColor }}>
              {opp.currentStageName}
            </Badge>
          )}
          <button
            onClick={() => setShowMove(true)}
            className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Mover etapa
          </button>
          {!opp.isClosed && (
            <button
              onClick={() => setShowClose(true)}
              className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
            >
              Cerrar
            </button>
          )}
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

      {/* Info cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Monto</p>
          <p className="mt-1 text-lg font-semibold">
            {opp.amount != null ? `$${opp.amount.toLocaleString()}` : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Probabilidad</p>
          <p className="mt-1 text-lg font-semibold">
            {opp.probability != null ? `${opp.probability}%` : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Monto ponderado</p>
          <p className="mt-1 text-lg font-semibold">
            {opp.weightedAmount != null ? `$${opp.weightedAmount.toLocaleString()}` : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Cierre estimado</p>
          <p className="mt-1 text-lg font-semibold">
            {opp.expectedCloseDate
              ? format(new Date(opp.expectedCloseDate), "dd MMM yyyy", { locale: es })
              : "—"}
          </p>
        </div>
      </div>

      {/* Lost reason banner */}
      {opp.isClosed && opp.lostReason && (
        <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-xs font-medium text-destructive">Motivo de pérdida</p>
          <p className="mt-1 text-sm">{opp.lostReason}</p>
        </div>
      )}

      {opp.description && (
        <div className="mb-6 rounded-lg border border-border bg-card p-4">
          <p className="text-sm font-medium">Descripción</p>
          <p className="mt-1 text-sm text-muted-foreground">{opp.description}</p>
        </div>
      )}

      {/* Tabs */}
      <Tabs.Root defaultValue="activities">
        <Tabs.List className="mb-4 flex border-b border-border">
          {[
            { value: "activities", label: "Actividades" },
            { value: "tasks", label: "Tareas" },
            { value: "notes", label: "Notas" },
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
          <NoteSection opportunityId={opportunityId} />
        </Tabs.Content>
      </Tabs.Root>

      {/* Add Activity Modal */}
      <Modal open={showAddActivity} onClose={() => setShowAddActivity(false)} title="Nueva actividad">
        <ActivityForm
          defaultValues={{ opportunityId }}
          onSubmit={handleCreateActivity}
          isLoading={createActivity.isPending}
        />
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Nueva tarea">
        <TaskForm
          defaultValues={{ opportunityId }}
          onSubmit={handleCreateTask}
          isLoading={createTask.isPending}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar oportunidad">
        <OpportunityForm
          defaultValues={{
            title: opp.title,
            amount: opp.amount,
            expectedCloseDate: opp.expectedCloseDate,
            description: opp.description,
            companyId: opp.companyId,
            primaryContactId: opp.primaryContactId,
            assignedToId: opp.assignedToId,
            currentStageId: opp.currentStageId,
          }}
          onSubmit={handleUpdate}
          isLoading={updateOpp.isPending}
        />
      </Modal>

      {/* Move Stage Modal */}
      <Modal open={showMove} onClose={() => setShowMove(false)} title="Mover etapa">
        <div className="space-y-4">
          <select
            value={moveStageId}
            onChange={(e) => setMoveStageId(e.target.value ? Number(e.target.value) : "")}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">Seleccionar etapa</option>
            {stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleMove}
            disabled={!moveStageId || moveStage.isPending}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {moveStage.isPending ? "Moviendo…" : "Mover"}
          </button>
        </div>
      </Modal>

      {/* Close Modal */}
      <Modal open={showClose} onClose={() => setShowClose(false)} title="Cerrar oportunidad">
        <div className="space-y-4">
          <div className="flex gap-6">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                checked={closeWon}
                onChange={() => setCloseWon(true)}
                className="h-4 w-4"
              />
              <span className="text-sm text-green-600 font-medium">Ganada</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                checked={!closeWon}
                onChange={() => setCloseWon(false)}
                className="h-4 w-4"
              />
              <span className="text-sm text-destructive font-medium">Perdida</span>
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Fecha de cierre</label>
            <input
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          {!closeWon && (
            <div>
              <label className="mb-1 block text-sm font-medium">Motivo de pérdida</label>
              <textarea
                value={closeLostReason}
                onChange={(e) => setCloseLostReason(e.target.value)}
                rows={2}
                placeholder="Precio, competencia, timing…"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}
          <button
            onClick={handleClose}
            disabled={closeOpp.isPending}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {closeOpp.isPending ? "Cerrando…" : "Cerrar oportunidad"}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={showDelete}
        onOpenChange={(open) => !open && setShowDelete(false)}
        title="Eliminar oportunidad"
        description={`¿Seguro que deseas eliminar "${opp.title}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
