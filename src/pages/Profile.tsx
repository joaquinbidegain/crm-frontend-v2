import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { authApi } from "@/features/auth/api/authApi"
import { Badge } from "@/components/ui/Badge"

const profileSchema = z.object({
  fullName: z.string().min(2, "Nombre mínimo 2 caracteres"),
  email: z.string().email("Email no válido"),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Contraseña actual requerida"),
  newPassword: z.string().min(6, "Mínimo 6 caracteres"),
  confirmPassword: z.string().min(1, "Confirma la contraseña"),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

type ProfileFormValues = z.infer<typeof profileSchema>
type PasswordFormValues = z.infer<typeof passwordSchema>

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  SALES_REP: "Representante de ventas",
  VIEWER: "Solo lectura",
}

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function Profile() {
  const { user, updateUser } = useAuth()
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
    },
  })

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  })

  const handleProfileSubmit = async (values: ProfileFormValues) => {
    setProfileLoading(true)
    try {
      const updated = await authApi.updateProfile(values)
      updateUser(updated)
      toast.success("Perfil actualizado correctamente")
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Error al actualizar perfil")
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSubmit = async (values: PasswordFormValues) => {
    setPasswordLoading(true)
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      passwordForm.reset()
      toast.success("Contraseña cambiada correctamente")
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Error al cambiar contraseña")
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <h1 className="text-2xl font-semibold">Mi perfil</h1>

      {/* Info personal */}
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Información personal</h2>
          {user?.role && (
            <Badge variant={user.role === "ADMIN" ? "danger" : user.role === "MANAGER" ? "warning" : "muted"}>
              {ROLE_LABELS[user.role] ?? user.role}
            </Badge>
          )}
        </div>
        <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Nombre completo</label>
            <input {...profileForm.register("fullName")} className={inputClass} />
            {profileForm.formState.errors.fullName && (
              <p className="mt-1 text-xs text-destructive">
                {profileForm.formState.errors.fullName.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input {...profileForm.register("email")} type="email" className={inputClass} />
            {profileForm.formState.errors.email && (
              <p className="mt-1 text-xs text-destructive">
                {profileForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={profileLoading}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {profileLoading ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      </div>

      {/* Cambiar contraseña */}
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="mb-4 text-base font-semibold">Cambiar contraseña</h2>
        <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Contraseña actual</label>
            <input
              {...passwordForm.register("currentPassword")}
              type="password"
              className={inputClass}
            />
            {passwordForm.formState.errors.currentPassword && (
              <p className="mt-1 text-xs text-destructive">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Nueva contraseña</label>
            <input
              {...passwordForm.register("newPassword")}
              type="password"
              className={inputClass}
            />
            {passwordForm.formState.errors.newPassword && (
              <p className="mt-1 text-xs text-destructive">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Confirmar nueva contraseña</label>
            <input
              {...passwordForm.register("confirmPassword")}
              type="password"
              className={inputClass}
            />
            {passwordForm.formState.errors.confirmPassword && (
              <p className="mt-1 text-xs text-destructive">
                {passwordForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {passwordLoading ? "Cambiando…" : "Cambiar contraseña"}
          </button>
        </form>
      </div>
    </div>
  )
}
