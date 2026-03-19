import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { usersApi, type UsersFilters } from "../api/usersApi"
import type { UserRequest } from "@/types/user"

export const usersKeys = {
  all: ["users"] as const,
  lists: () => [...usersKeys.all, "list"] as const,
  list: (filters: UsersFilters) => [...usersKeys.lists(), filters] as const,
  detail: (id: number) => [...usersKeys.all, "detail", id] as const,
}

export function useUsers(filters: UsersFilters = {}) {
  return useQuery({
    queryKey: usersKeys.list(filters),
    queryFn: () => usersApi.getAll(filters),
  })
}

export function useUser(id: number) {
  return useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: UserRequest) => usersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all })
      toast.success("Usuario creado correctamente")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al crear usuario")
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UserRequest }) => usersApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all })
      queryClient.invalidateQueries({ queryKey: usersKeys.detail(id) })
      toast.success("Usuario actualizado correctamente")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al actualizar usuario")
    },
  })
}

export function useDeactivateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => usersApi.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all })
      toast.success("Usuario desactivado")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al desactivar usuario")
    },
  })
}

export function useActivateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => usersApi.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all })
      toast.success("Usuario activado")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al activar usuario")
    },
  })
}
