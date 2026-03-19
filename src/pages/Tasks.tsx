import { useState } from "react"
import { Plus, CheckCircle, Pencil, Trash2 } from "lucide-react"
import * as Tabs from "@radix-ui/react-tabs"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useCompleteTask,
  useDeleteTask,
} from "@/features/tasks/hooks/useTasks"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { Pagination } from "@/components/ui/Pagination"
import { TaskForm } from "@/features/tasks/components/TaskForm"
import { usePagination } from "@/hooks/usePagination"
import type { TaskRequest, TaskStatus, TaskPriority } from "@/types/task"

const STATUS_TABS: { value: TaskStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "PENDING", label: "Pendiente" },
  { value: "IN_PROGRESS", label: "En progreso" },
  { value: "COMPLETED", label: "Completadas" },
]

const PRIORITY_VARIANT: Record<TaskPriority, "danger" | "warning" | "muted" | "primary"> = {
  URGENT: "danger",
  HIGH: "warning",
  MEDIUM: "primary",
  LOW: "muted",
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  URGENT: "Urgente",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
}

export function Tasks() {
  const [activeTab, setActiveTab] = useState<TaskStatus | "ALL">("ALL")
  const [showCreate, setShowCreate] = useState(false)
  const [editTask, setEditTask] = useState<{ id: number; data: TaskRequest } | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const { page, size, setPage, reset } = usePagination(0, 20)

  const filters = activeTab !== "ALL" ? { status: activeTab } : {}
  const { data, isLoading, error, refetch } = useTasks({ ...filters, page, size })
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const completeTask = useCompleteTask()
  const deleteTask = useDeleteTask()

  const tasks = data?.content ?? []
  const totalPages = data?.totalPages ?? 0

  const handleCreate = (formData: TaskRequest) => {
    createTask.mutate(formData, { onSuccess: () => setShowCreate(false) })
  }

  const handleUpdate = (formData: TaskRequest) => {
    if (!editTask) return
    updateTask.mutate({ id: editTask.id, data: formData }, { onSuccess: () => setEditTask(null) })
  }

  const handleDelete = () => {
    if (deleteId === null) return
    deleteTask.mutate(deleteId)
    setDeleteId(null)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tareas</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Nueva tarea
        </button>
      </div>

      <Tabs.Root
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as TaskStatus | "ALL")}
      >
        <Tabs.List className="mb-4 flex border-b border-border">
          {STATUS_TABS.map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              onClick={() => reset()}
              className="px-4 py-2 text-sm text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {STATUS_TABS.map((tab) => (
          <Tabs.Content key={tab.value} value={tab.value}>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : error ? (
              <ErrorMessage message="No se pudieron cargar las tareas." onRetry={() => refetch()} />
            ) : tasks.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">No hay tareas.</p>
            ) : (
              <>
              <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {tasks.map((task) => {
                  const isOverdue =
                    task.dueDate &&
                    task.status !== "COMPLETED" &&
                    new Date(task.dueDate) < new Date()
                  return (
                    <li key={task.id} className="flex items-center gap-3 px-4 py-3">
                      <button
                        onClick={() => completeTask.mutate(task.id)}
                        disabled={task.status === "COMPLETED" || completeTask.isPending}
                        className="shrink-0 text-muted-foreground hover:text-primary disabled:opacity-40"
                        title="Completar"
                      >
                        <CheckCircle
                          className={`h-5 w-5 ${task.status === "COMPLETED" ? "text-green-500" : ""}`}
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium truncate ${
                            task.status === "COMPLETED"
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          {task.dueDate && (
                            <span className={isOverdue ? "text-destructive font-medium" : ""}>
                              {format(new Date(task.dueDate), "dd MMM yyyy", { locale: es })}
                              {isOverdue && " (vencida)"}
                            </span>
                          )}
                          {task.assignedTo && <span>· {task.assignedTo.fullName}</span>}
                        </div>
                      </div>
                      {task.priority && (
                        <Badge variant={PRIORITY_VARIANT[task.priority]}>
                          {PRIORITY_LABELS[task.priority]}
                        </Badge>
                      )}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            setEditTask({
                              id: task.id,
                              data: {
                                title: task.title,
                                description: task.description,
                                dueDate: task.dueDate,
                                status: task.status,
                                priority: task.priority,
                                assignedToId: task.assignedTo?.id ?? 0,
                              },
                            })
                          }
                          className="rounded p-1 hover:bg-accent"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => setDeleteId(task.id)}
                          className="rounded p-1 hover:bg-accent"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </Tabs.Content>
        ))}
      </Tabs.Root>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva tarea">
        <TaskForm onSubmit={handleCreate} isLoading={createTask.isPending} />
      </Modal>

      <Modal open={editTask !== null} onClose={() => setEditTask(null)} title="Editar tarea">
        {editTask && (
          <TaskForm
            defaultValues={editTask.data}
            onSubmit={handleUpdate}
            isLoading={updateTask.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Eliminar tarea"
        description="¿Seguro que deseas eliminar esta tarea? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}
