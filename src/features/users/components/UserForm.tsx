import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import type { UserRequest } from "@/types/user"

const createSchema = z.object({
  fullName: z.string().min(2, "Nombre requerido (mínimo 2 caracteres)"),
  email: z.string().email("Email no válido"),
  password: z.string().min(6, "Contraseña mínima 6 caracteres"),
  role: z.enum(["ADMIN", "MANAGER", "SALES_REP", "VIEWER"]),
  active: z.boolean(),
})

const updateSchema = z.object({
  fullName: z.string().min(2, "Nombre requerido (mínimo 2 caracteres)"),
  email: z.string().email("Email no válido"),
  password: z.string().min(6, "Mínimo 6 caracteres").optional().or(z.literal("")),
  role: z.enum(["ADMIN", "MANAGER", "SALES_REP", "VIEWER"]),
  active: z.boolean(),
})

type CreateFormValues = z.infer<typeof createSchema>
type UpdateFormValues = z.infer<typeof updateSchema>
type FormValues = CreateFormValues | UpdateFormValues

interface UserFormProps {
  defaultValues?: Partial<FormValues>
  isEdit?: boolean
  onSubmit: (data: UserRequest) => void
  isLoading?: boolean
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  SALES_REP: "Representante de ventas",
  VIEWER: "Solo lectura",
}

export function UserForm({ defaultValues, isEdit = false, onSubmit, isLoading }: UserFormProps) {
  const schema = isEdit ? updateSchema : createSchema

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: "SALES_REP",
      active: true,
      ...defaultValues,
    },
  })

  const handleSubmitForm = (values: any) => {
    const payload: UserRequest = {
      fullName: values.fullName,
      email: values.email,
      role: values.role,
      active: values.active,
    }
    if (values.password) {
      payload.password = values.password
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Nombre completo *</label>
        <input {...register("fullName")} className={inputClass} />
        {errors.fullName && (
          <p className="mt-1 text-xs text-destructive">{errors.fullName.message as string}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Email *</label>
        <input {...register("email")} type="email" className={inputClass} />
        {errors.email && (
          <p className="mt-1 text-xs text-destructive">{errors.email.message as string}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          {isEdit ? "Nueva contraseña (dejar en blanco para no cambiar)" : "Contraseña *"}
        </label>
        <input {...register("password")} type="password" className={inputClass} />
        {errors.password && (
          <p className="mt-1 text-xs text-destructive">{errors.password.message as string}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Rol *</label>
        <select {...register("role")} className={inputClass}>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.role && (
          <p className="mt-1 text-xs text-destructive">{errors.role.message as string}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input {...register("active")} type="checkbox" id="active" className="h-4 w-4" />
        <label htmlFor="active" className="text-sm font-medium">
          Usuario activo
        </label>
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
