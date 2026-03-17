import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  contactsApi,
  type ContactsFilters,
} from "../api/contactsApi"
import type { ContactRequest } from "@/types/contact"

export const contactsKeys = {
  all: ["contacts"] as const,
  lists: () => [...contactsKeys.all, "list"] as const,
  list: (filters: ContactsFilters) => [...contactsKeys.lists(), filters] as const,
  details: () => [...contactsKeys.all, "detail"] as const,
  detail: (id: number) => [...contactsKeys.details(), id] as const,
  timeline: (id: number) => [...contactsKeys.detail(id), "timeline"] as const,
  byCompany: (companyId: number, filters: ContactsFilters) =>
    [...contactsKeys.lists(), "company", companyId, filters] as const,
}

export function useContacts(filters: ContactsFilters = {}) {
  return useQuery({
    queryKey: contactsKeys.list(filters),
    queryFn: () => contactsApi.getAll(filters),
  })
}

export function useContact(id: number) {
  return useQuery({
    queryKey: contactsKeys.detail(id),
    queryFn: () => contactsApi.getById(id),
    enabled: !!id,
  })
}

export function useContactsByCompany(companyId: number, filters: ContactsFilters = {}) {
  return useQuery({
    queryKey: contactsKeys.byCompany(companyId, filters),
    queryFn: () => contactsApi.getByCompany(companyId, filters),
    enabled: !!companyId,
  })
}

export function useContactTimeline(id: number) {
  return useQuery({
    queryKey: contactsKeys.timeline(id),
    queryFn: () => contactsApi.getTimeline(id),
    enabled: !!id,
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contact: ContactRequest) => contactsApi.create(contact),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contactsKeys.lists() })
      toast.success("Contact created successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to create contact")
    },
  })
}

export function useUpdateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ContactRequest }) =>
      contactsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: contactsKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: contactsKeys.lists() })
      toast.success("Contact updated successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to update contact")
    },
  })
}

export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => contactsApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: contactsKeys.lists() })
      queryClient.invalidateQueries({ queryKey: contactsKeys.detail(id) })
      toast.success("Contact deleted successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to delete contact")
    },
  })
}

