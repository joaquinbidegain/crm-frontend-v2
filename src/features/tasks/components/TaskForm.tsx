import { useForm, useWatch, type SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { TaskRequest } from "@/types/task"
import { useAuth } from "@/features/auth/context/AuthContext"
import { useUsers } from "@/features/users/hooks/useUsers"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import { useCompanies } from "@/features/companies/hooks/useCompanies"
import { useOpportunities } from "@/features/opportunities/hooks/useOpportunities"

const schema = z.object({
  title: z.string().min(1, "Título requerido"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  assignedToId: z.coerce.number().min(1, "Asignado requerido"),
  relatedTo: z.enum(["none", "contact", "company", "opportunity"]).optional(),
  contactId: z.coerce.number().optional(),
  companyId: z.coerce.number().optional(),
  opportunityId: z.coerce.number().optional(),
})

type FormValues = z.infer<typeof schema>

interface TaskFormProps {
  defaultValues?: Partial<TaskRequest & { relatedTo?: string }>
  onSubmit: (data: TaskRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

function inferRelatedTo(v: Partial<TaskRequest>): "none" | "contact" | "company" | "opportunity" {
  if (v.opportunityId) return "opportunity"
  if (v.companyId) return "company"
  if (v.contactId) return "contact"
  return "none"
}

export function TaskForm({ defaultValues, onSubmit, isLoading }: TaskFormProps) {
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      assignedToId: user?.id,
      status: "PENDING" as const,
      priority: "MEDIUM" as const,
      contactId: defaultValues?.contactId,
      companyId: defaultValues?.companyId,
      opportunityId: defaultValues?.opportunityId,
      ...defaultValues,
      relatedTo: inferRelatedTo(defaultValues ?? {}),
    },
  })

  const relatedTo = useWatch({ control, name: "relatedTo" })

  const { data: usersData } = useUsers({ active: true, size: 200 })
  const { data: contactsData } = useContacts({ size: 200 })
  const { data: companiesData } = useCompanies({ size: 200 })
  const { data: opportunitiesData } = useOpportunities({ size: 200 })

  const users = usersData?.content ?? []
  const contacts = contactsData?.content ?? []
  const companies = companiesData?.content ?? []
  const opportunities = opportunitiesData?.content ?? []

  const handleSubmitForm: SubmitHandler<FormValues> = (values) => {
    const payload: TaskRequest = {
      title: values.title,
      description: values.description,
      dueDate: values.dueDate,
      priority: values.priority,
      status: values.status,
      assignedToId: values.assignedToId,
      contactId: values.relatedTo === "contact" ? values.contactId : undefined,
      companyId: values.relatedTo === "company" ? values.companyId : undefined,
      opportunityId: values.relatedTo === "opportunity" ? values.opportunityId : undefined,
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-4">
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
        <label className="mb-1 block text-sm font-medium">Asignado a *</label>
        <select {...register("assignedToId")} className={inputClass}>
          <option value="">Seleccionar usuario…</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName}
            </option>
          ))}
        </select>
        {errors.assignedToId && (
          <p className="mt-1 text-xs text-destructive">{errors.assignedToId.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Relacionada con</label>
        <select {...register("relatedTo")} className={inputClass}>
          <option value="none">Sin relación</option>
          <option value="contact">Contacto</option>
          <option value="company">Empresa</option>
          <option value="opportunity">Oportunidad</option>
        </select>
      </div>

      {relatedTo === "contact" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Contacto</label>
          <select {...register("contactId")} className={inputClass}>
            <option value="">Seleccionar contacto…</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>
        </div>
      )}

      {relatedTo === "company" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Empresa</label>
          <select {...register("companyId")} className={inputClass}>
            <option value="">Seleccionar empresa…</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {relatedTo === "opportunity" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Oportunidad</label>
          <select {...register("opportunityId")} className={inputClass}>
            <option value="">Seleccionar oportunidad…</option>
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </div>
      )}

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
