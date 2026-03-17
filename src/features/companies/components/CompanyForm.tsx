import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { CompanyRequest } from "@/types/company"

const schema = z.object({
  name: z.string().min(1, "Nombre requerido"),
  industry: z.string().optional(),
  size: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  address: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface CompanyFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (data: CompanyRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function CompanyForm({ defaultValues, onSubmit, isLoading }: CompanyFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Nombre *</label>
        <input {...register("name")} className={inputClass} />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Industria</label>
          <input {...register("industry")} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Tamaño</label>
          <input {...register("size")} placeholder="ej. 1-10, 11-50…" className={inputClass} />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Teléfono</label>
        <input {...register("phone")} className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Sitio web</label>
        <input {...register("website")} className={inputClass} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Dirección</label>
        <input {...register("address")} className={inputClass} />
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
