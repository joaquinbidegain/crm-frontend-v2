import { useState } from "react"
import { Plus, Search, UserCheck, UserX } from "lucide-react"
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeactivateUser,
  useActivateUser,
} from "@/features/users/hooks/useUsers"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { Pagination } from "@/components/ui/Pagination"
import { UserForm } from "@/features/users/components/UserForm"
import { useDebounce } from "@/hooks/useDebounce"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { usePagination } from "@/hooks/usePagination"
import type { UserRequest, UserResponse } from "@/types/user"

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  MANAGER: "Gerente",
  SALES_REP: "Ventas",
  VIEWER: "Lectura",
}

export function Users() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [editUser, setEditUser] = useState<{ id: number; data: Partial<UserRequest> } | null>(null)
  const [deactivateId, setDeactivateId] = useState<number | null>(null)

  const debouncedSearch = useDebounce(search, 400)
  const { page, size, setPage } = usePagination(0, 20)

  const { data, isLoading, error, refetch } = useUsers({
    search: debouncedSearch || undefined,
    page,
    size,
  })

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deactivateUser = useDeactivateUser()
  const activateUser = useActivateUser()

  const users = data?.content ?? []
  const totalPages = data?.totalPages ?? 0

  // Only ADMIN can access this page
  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No tienes permisos para ver esta sección.
      </div>
    )
  }

  const handleCreate = (formData: UserRequest) => {
    createUser.mutate(formData, { onSuccess: () => setShowCreate(false) })
  }

  const handleUpdate = (formData: UserRequest) => {
    if (!editUser) return
    updateUser.mutate({ id: editUser.id, data: formData }, { onSuccess: () => setEditUser(null) })
  }

  const handleDeactivate = () => {
    if (deactivateId === null) return
    deactivateUser.mutate(deactivateId)
    setDeactivateId(null)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Usuarios</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Nuevo usuario
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
          placeholder="Buscar por nombre o email…"
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <ErrorMessage message="No se pudieron cargar los usuarios." onRetry={() => refetch()} />
      ) : (
        <>
          <div className="rounded-lg border border-border bg-card">
            {users.length === 0 ? (
              <p className="p-8 text-center text-muted-foreground">No hay usuarios.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">Nombre</th>
                    <th className="px-4 py-3 text-left font-medium">Email</th>
                    <th className="px-4 py-3 text-left font-medium">Rol</th>
                    <th className="px-4 py-3 text-left font-medium">Estado</th>
                    <th className="px-4 py-3 text-right font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u: UserResponse) => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{u.fullName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={u.role === "ADMIN" ? "danger" : u.role === "MANAGER" ? "warning" : "muted"}>
                          {ROLE_LABELS[u.role] ?? u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={u.active ? "success" : "muted"}>
                          {u.active ? "Activo" : "Inactivo"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              setEditUser({
                                id: u.id,
                                data: {
                                  fullName: u.fullName,
                                  email: u.email,
                                  role: u.role as any,
                                  active: u.active,
                                },
                              })
                            }
                            className="rounded px-2 py-1 text-xs hover:bg-accent"
                          >
                            Editar
                          </button>
                          {u.active ? (
                            <button
                              onClick={() => setDeactivateId(u.id)}
                              disabled={u.id === currentUser?.id}
                              className="rounded px-2 py-1 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-40"
                              title={u.id === currentUser?.id ? "No puedes desactivarte a ti mismo" : ""}
                            >
                              <UserX className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => activateUser.mutate(u.id)}
                              className="rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nuevo usuario">
        <UserForm onSubmit={handleCreate} isLoading={createUser.isPending} />
      </Modal>

      <Modal open={editUser !== null} onClose={() => setEditUser(null)} title="Editar usuario">
        {editUser && (
          <UserForm
            defaultValues={editUser.data}
            isEdit
            onSubmit={handleUpdate}
            isLoading={updateUser.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deactivateId !== null}
        onOpenChange={(open) => !open && setDeactivateId(null)}
        title="Desactivar usuario"
        description="¿Seguro que deseas desactivar este usuario? No podrá iniciar sesión."
        confirmLabel="Desactivar"
        variant="destructive"
        onConfirm={handleDeactivate}
      />
    </div>
  )
}
