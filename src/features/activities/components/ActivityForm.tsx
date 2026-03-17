import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { ActivityRequest } from "@/types/activity"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import { useCompanies } from "@/features/companies/hooks/useCompanies"
import { useOpportunities } from "@/features/opportunities/hooks/useOpportunities"

const schema = z.object({
  type: z.enum(["CALL", "EMAIL", "MEETING", "NOTE", "OTHER"]),
  subject: z.string().min(1, "Asunto requerido"),
  activityDate: z.string().min(1, "Fecha requerida"),
  description: z.string().optional(),
  duration: z.coerce.number().optional(),
  relatedTo: z.enum(["contact", "company", "opportunity"]),
  contactId: z.coerce.number().optional(),
  companyId: z.coerce.number().optional(),
  opportunityId: z.coerce.number().optional(),
}).refine(
  (d) => {
    if (d.relatedTo === "contact") return !!d.contactId
    if (d.relatedTo === "company") return !!d.companyId
    if (d.relatedTo === "opportunity") return !!d.opportunityId
    return false
  },
  { message: "Selecciona una entidad relacionada", path: ["contactId"] }
)

type FormValues = z.infer<typeof schema>

interface ActivityFormProps {
  defaultValues?: Partial<ActivityRequest>
  onSubmit: (data: ActivityRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

function inferRelatedTo(v: Partial<ActivityRequest>): "contact" | "company" | "opportunity" {
  if (v.opportunityId) return "opportunity"
  if (v.companyId) return "company"
  return "contact"
}

export function ActivityForm({ defaultValues, onSubmit, isLoading }: ActivityFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "CALL",
      activityDate: new Date().toISOString().slice(0, 16),
      relatedTo: inferRelatedTo(defaultValues ?? {}),
      contactId: defaultValues?.contactId,
      companyId: defaultValues?.companyId,
      opportunityId: defaultValues?.opportunityId,
      ...defaultValues,
    },
  })

  const relatedTo = useWatch({ control, name: "relatedTo" })

  const { data: contactsData } = useContacts({ size: 200 })
  const { data: companiesData } = useCompanies({ size: 200 })
  const { data: opportunitiesData } = useOpportunities({ size: 200 })

  const contacts = contactsData?.content ?? []
  const companies = companiesData?.content ?? []
  const opportunities = opportunitiesData?.content ?? []

  const handleSubmitForm = (values: FormValues) => {
    const payload: ActivityRequest = {
      type: values.type,
      subject: values.subject,
      activityDate: values.activityDate,
      description: values.description,
      duration: values.duration,
      contactId: values.relatedTo === "contact" ? values.contactId : undefined,
      companyId: values.relatedTo === "company" ? values.companyId : undefined,
      opportunityId: values.relatedTo === "opportunity" ? values.opportunityId : undefined,
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Tipo *</label>
          <select {...register("type")} className={inputClass}>
            <option value="CALL">Llamada</option>
            <option value="EMAIL">Email</option>
            <option value="MEETING">Reunión</option>
            <option value="NOTE">Nota</option>
            <option value="OTHER">Otro</option>
          </select>
          {errors.type && <p className="mt-1 text-xs text-destructive">{errors.type.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Fecha *</label>
          <input {...register("activityDate")} type="datetime-local" className={inputClass} />
          {errors.activityDate && (
            <p className="mt-1 text-xs text-destructive">{errors.activityDate.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Asunto *</label>
        <input {...register("subject")} className={inputClass} />
        {errors.subject && (
          <p className="mt-1 text-xs text-destructive">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Descripción</label>
        <textarea {...register("description")} rows={2} className={inputClass} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Duración (min)</label>
        <input {...register("duration")} type="number" min="0" className={inputClass} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Relacionada con *</label>
        <select {...register("relatedTo")} className={inputClass}>
          <option value="contact">Contacto</option>
          <option value="company">Empresa</option>
          <option value="opportunity">Oportunidad</option>
        </select>
      </div>

      {relatedTo === "contact" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Contacto *</label>
          <select {...register("contactId")} className={inputClass}>
            <option value="">Seleccionar contacto…</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>
          {errors.contactId && (
            <p className="mt-1 text-xs text-destructive">{errors.contactId.message}</p>
          )}
        </div>
      )}

      {relatedTo === "company" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Empresa *</label>
          <select {...register("companyId")} className={inputClass}>
            <option value="">Seleccionar empresa…</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.companyId && (
            <p className="mt-1 text-xs text-destructive">{errors.companyId.message}</p>
          )}
        </div>
      )}

      {relatedTo === "opportunity" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Oportunidad *</label>
          <select {...register("opportunityId")} className={inputClass}>
            <option value="">Seleccionar oportunidad…</option>
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
          {errors.opportunityId && (
            <p className="mt-1 text-xs text-destructive">{errors.opportunityId.message}</p>
          )}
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
