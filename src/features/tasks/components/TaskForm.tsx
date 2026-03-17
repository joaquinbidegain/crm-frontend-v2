import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { TaskRequest } from "@/types/task"
import { useAuth } from "@/features/auth/context/AuthContext"

const schema = z.object({
  title: z.string().min(1, "Título requerido"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  assignedToId: z.coerce.number().min(1, "Asignado requerido"),
  contactId: z.coerce.number().optional(),
  companyId: z.coerce.number().optional(),
  opportunityId: z.coerce.number().optional(),
})

type FormValues = z.infer<typeof schema>

interface TaskFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (data: TaskRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function TaskForm({ defaultValues, onSubmit, isLoading }: TaskFormProps) {
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      assignedToId: user?.id,
      status: "PENDING",
      priority: "MEDIUM",
      ...defaultValues,
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Título *</label>
        <input {...register("title")} className={inputClass} />
        {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Descripción</label>
        <textarea {...register("description")} rows={2} className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Fecha límite</label>
          <input {...register("dueDate")} type="date" className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Prioridad</label>
          <select {...register("priority")} className={inputClass}>
            <option value="LOW">Baja</option>
            <option value="MEDIUM">Media</option>
            <option value="HIGH">Alta</option>
            <option value="URGENT">Urgente</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Estado</label>
        <select {...register("status")} className={inputClass}>
          <option value="PENDING">Pendiente</option>
          <option value="IN_PROGRESS">En progreso</option>
          <option value="COMPLETED">Completada</option>
          <option value="CANCELLED">Cancelada</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">ID de usuario asignado *</label>
        <input {...register("assignedToId")} type="number" className={inputClass} />
        {errors.assignedToId && (
          <p className="mt-1 text-xs text-destructive">{errors.assignedToId.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {isLoading ? "Guardando…" : "Guardar"}
      </button>
    </form>
  )
}
