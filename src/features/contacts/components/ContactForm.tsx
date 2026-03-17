import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { ContactRequest } from "@/types/contact"
import { useCompanies } from "@/features/companies/hooks/useCompanies"

const schema = z.object({
  firstName: z.string().min(1, "Nombre requerido"),
  lastName: z.string().min(1, "Apellido requerido"),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  position: z.string().optional(),
  companyId: z.coerce.number().optional(),
})

type FormValues = z.infer<typeof schema>

interface ContactFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (data: ContactRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function ContactForm({ defaultValues, onSubmit, isLoading }: ContactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const { data: companiesData } = useCompanies({ size: 200 })
  const companies = companiesData?.content ?? []

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Nombre *</label>
          <input {...register("firstName")} className={inputClass} />
          {errors.firstName && (
            <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Apellido *</label>
          <input {...register("lastName")} className={inputClass} />
          {errors.lastName && (
            <p className="mt-1 text-xs text-destructive">{errors.lastName.message}</p>
          )}
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Email *</label>
        <input {...register("email")} type="email" className={inputClass} />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Teléfono</label>
        <input {...register("phone")} className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Cargo</label>
        <input {...register("position")} className={inputClass} />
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
