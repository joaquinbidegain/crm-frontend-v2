import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { OpportunityRequest } from "@/types/opportunity"
import { usePipelineStages } from "@/features/opportunities/hooks/usePipelineStages"
import { useCompanies } from "@/features/companies/hooks/useCompanies"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import { useAuth } from "@/features/auth/hooks/useAuth"

const schema = z.object({
  title: z.string().min(1, "Título requerido"),
  amount: z.coerce.number().optional(),
  probability: z.coerce.number().min(0).max(100).optional(),
  expectedCloseDate: z.string().optional(),
  description: z.string().optional(),
  companyId: z.coerce.number().optional(),
  primaryContactId: z.coerce.number().optional(),
  assignedToId: z.coerce.number().optional(),
  currentStageId: z.coerce.number().optional(),
})

type FormValues = z.infer<typeof schema>

interface OpportunityFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (data: OpportunityRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function OpportunityForm({ defaultValues, onSubmit, isLoading }: OpportunityFormProps) {
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      assignedToId: defaultValues?.assignedToId ?? user?.id,
      ...defaultValues,
    },
  })

  const { data: stages = [] } = usePipelineStages()
  const { data: companiesData } = useCompanies({ size: 200 })
  const companies = companiesData?.content ?? []
  const { data: contactsData } = useContacts({ size: 200 })
  const contacts = contactsData?.content ?? []

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Título *</label>
        <input {...register("title")} className={inputClass} />
        {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Monto</label>
          <input {...register("amount")} type="number" min="0" step="0.01" className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Probabilidad (%)</label>
          <input {...register("probability")} type="number" min="0" max="100" className={inputClass} placeholder="Auto" />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Cierre estimado</label>
        <input {...register("expectedCloseDate")} type="date" className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Etapa</label>
        <select {...register("currentStageId")} className={inputClass}>
          <option value="">Sin etapa</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Empresa</label>
        <select {...register("companyId")} className={inputClass}>
          <option value="">Sin empresa</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Contacto principal</label>
        <select {...register("primaryContactId")} className={inputClass}>
          <option value="">Sin contacto</option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.fullName}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Descripción</label>
        <textarea {...register("description")} rows={3} className={inputClass} />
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
