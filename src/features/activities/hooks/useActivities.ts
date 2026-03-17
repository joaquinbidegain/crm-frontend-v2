import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  activitiesApi,
  type ActivitiesFilters,
} from "../api/activitiesApi"
import type { ActivityRequest } from "@/types/activity"

export const activitiesKeys = {
  all: ["activities"] as const,
  lists: () => [...activitiesKeys.all, "list"] as const,
  list: (filters: ActivitiesFilters) => [...activitiesKeys.lists(), filters] as const,
  details: () => [...activitiesKeys.all, "detail"] as const,
  detail: (id: number) => [...activitiesKeys.details(), id] as const,
  byContact: (contactId: number, filters: ActivitiesFilters) =>
    [...activitiesKeys.lists(), "contact", contactId, filters] as const,
  byCompany: (companyId: number, filters: ActivitiesFilters) =>
    [...activitiesKeys.lists(), "company", companyId, filters] as const,
  byOpportunity: (opportunityId: number, filters: ActivitiesFilters) =>
    [...activitiesKeys.lists(), "opportunity", opportunityId, filters] as const,
}

export function useActivities(filters: ActivitiesFilters = {}) {
  return useQuery({
    queryKey: activitiesKeys.list(filters),
    queryFn: () => activitiesApi.getAll(filters),
  })
}

export function useActivity(id: number) {
  return useQuery({
    queryKey: activitiesKeys.detail(id),
    queryFn: () => activitiesApi.getById(id),
    enabled: !!id,
  })
}

export function useActivitiesByContact(contactId: number, filters: ActivitiesFilters = {}) {
  return useQuery({
    queryKey: activitiesKeys.byContact(contactId, filters),
    queryFn: () => activitiesApi.getByContact(contactId, filters),
    enabled: !!contactId,
  })
}

export function useActivitiesByCompany(companyId: number, filters: ActivitiesFilters = {}) {
  return useQuery({
    queryKey: activitiesKeys.byCompany(companyId, filters),
    queryFn: () => activitiesApi.getByCompany(companyId, filters),
    enabled: !!companyId,
  })
}

export function useActivitiesByOpportunity(
  opportunityId: number,
  filters: ActivitiesFilters = {}
) {
  return useQuery({
    queryKey: activitiesKeys.byOpportunity(opportunityId, filters),
    queryFn: () => activitiesApi.getByOpportunity(opportunityId, filters),
    enabled: !!opportunityId,
  })
}

export function useCreateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ActivityRequest) => activitiesApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: activitiesKeys.lists() })
      toast.success("Activity created successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to create activity")
    },
  })
}

export function useUpdateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActivityRequest }) =>
      activitiesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: activitiesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: activitiesKeys.lists() })
      toast.success("Activity updated successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to update activity")
    },
  })
}

export function useDeleteActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => activitiesApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: activitiesKeys.lists() })
      queryClient.invalidateQueries({ queryKey: activitiesKeys.detail(id) })
      toast.success("Activity deleted successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to delete activity")
    },
  })
}

