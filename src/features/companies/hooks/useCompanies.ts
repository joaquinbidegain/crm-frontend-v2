import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { companiesApi, type CompaniesFilters } from "../api/companiesApi"
import type { CompanyRequest } from "@/types/company"

// Query keys
export const companiesKeys = {
  all: ["companies"] as const,
  lists: () => [...companiesKeys.all, "list"] as const,
  list: (filters: CompaniesFilters) => [...companiesKeys.lists(), filters] as const,
  details: () => [...companiesKeys.all, "detail"] as const,
  detail: (id: number) => [...companiesKeys.details(), id] as const,
  timeline: (id: number) => [...companiesKeys.detail(id), "timeline"] as const,
}

// Hook para listar companies
export function useCompanies(filters: CompaniesFilters = {}) {
  return useQuery({
    queryKey: companiesKeys.list(filters),
    queryFn: () => companiesApi.getAll(filters),
  })
}

// Hook para obtener company por ID
export function useCompany(id: number) {
  return useQuery({
    queryKey: companiesKeys.detail(id),
    queryFn: () => companiesApi.getById(id),
    enabled: !!id,
  })
}

// Hook para timeline
export function useCompanyTimeline(id: number) {
  return useQuery({
    queryKey: companiesKeys.timeline(id),
    queryFn: () => companiesApi.getTimeline(id),
    enabled: !!id,
  })
}

// Crear company
export function useCreateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (company: CompanyRequest) => companiesApi.create(company),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.all })
      toast.success("Empresa creada correctamente")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to create company")
    },
  })
}

// Actualizar company
export function useUpdateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CompanyRequest }) =>
      companiesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.all })
      queryClient.invalidateQueries({ queryKey: companiesKeys.detail(variables.id) })
      toast.success("Empresa actualizada correctamente")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al actualizar la empresa")
    },
  })
}

// Eliminar company
export function useDeleteCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => companiesApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.all })
      queryClient.invalidateQueries({ queryKey: companiesKeys.detail(id) })
      toast.success("Empresa eliminada correctamente")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Error al eliminar la empresa")
    },
  })
}

