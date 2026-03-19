import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { tasksApi, type TasksFilters } from "../api/tasksApi"
import type { TaskRequest } from "@/types/task"

export const tasksKeys = {
  all: ["tasks"] as const,
  lists: () => [...tasksKeys.all, "list"] as const,
  list: (filters: TasksFilters) => [...tasksKeys.lists(), filters] as const,
  details: () => [...tasksKeys.all, "detail"] as const,
  detail: (id: number) => [...tasksKeys.details(), id] as const,
  overdue: () => [...tasksKeys.all, "overdue"] as const,
  byAssigned: (userId: number, filters: TasksFilters) =>
    [...tasksKeys.lists(), "assigned", userId, filters] as const,
  byContact: (contactId: number) => [...tasksKeys.lists(), "contact", contactId] as const,
  byCompany: (companyId: number) => [...tasksKeys.lists(), "company", companyId] as const,
  byOpportunity: (opportunityId: number) => [...tasksKeys.lists(), "opportunity", opportunityId] as const,
}

export function useTasks(filters: TasksFilters = {}) {
  return useQuery({
    queryKey: tasksKeys.list(filters),
    queryFn: () => tasksApi.getAll(filters),
  })
}

export function useTask(id: number) {
  return useQuery({
    queryKey: tasksKeys.detail(id),
    queryFn: () => tasksApi.getById(id),
    enabled: !!id,
  })
}

export function useOverdueTasks(filters: Omit<TasksFilters, "status"> = {}) {
  return useQuery({
    queryKey: tasksKeys.overdue(),
    queryFn: () => tasksApi.getOverdue(filters),
  })
}

export function useTasksByAssignedUser(userId: number, filters: Omit<TasksFilters, "status"> = {}) {
  return useQuery({
    queryKey: tasksKeys.byAssigned(userId, filters as TasksFilters),
    queryFn: () => tasksApi.getByAssignedUser(userId, filters),
    enabled: !!userId,
  })
}

export function useTasksByContact(contactId: number, filters: Omit<TasksFilters, "status"> = {}) {
  return useQuery({
    queryKey: tasksKeys.byContact(contactId),
    queryFn: () => tasksApi.getByContact(contactId, filters),
    enabled: !!contactId,
  })
}

export function useTasksByCompany(companyId: number, filters: Omit<TasksFilters, "status"> = {}) {
  return useQuery({
    queryKey: tasksKeys.byCompany(companyId),
    queryFn: () => tasksApi.getByCompany(companyId, filters),
    enabled: !!companyId,
  })
}

export function useTasksByOpportunity(opportunityId: number, filters: Omit<TasksFilters, "status"> = {}) {
  return useQuery({
    queryKey: tasksKeys.byOpportunity(opportunityId),
    queryFn: () => tasksApi.getByOpportunity(opportunityId, filters),
    enabled: !!opportunityId,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: TaskRequest) => tasksApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksKeys.lists() })
      toast.success("Task created successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to create task")
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TaskRequest }) =>
      tasksApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: tasksKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: tasksKeys.lists() })
      toast.success("Task updated successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to update task")
    },
  })
}

export function useCompleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tasksApi.complete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: tasksKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: tasksKeys.lists() })
      queryClient.invalidateQueries({ queryKey: tasksKeys.overdue() })
      toast.success("Task completed successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to complete task")
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => tasksApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: tasksKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: tasksKeys.lists() })
      toast.success("Task deleted successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to delete task")
    },
  })
}

