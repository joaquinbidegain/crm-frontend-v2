import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { notesApi, type NotesFilters } from "../api/notesApi"
import type { NoteRequest } from "@/types/note"

export const notesKeys = {
  all: ["notes"] as const,
  lists: () => [...notesKeys.all, "list"] as const,
  list: (filters: NotesFilters) => [...notesKeys.lists(), filters] as const,
  details: () => [...notesKeys.all, "detail"] as const,
  detail: (id: number) => [...notesKeys.details(), id] as const,
}

export function useNotes(filters: NotesFilters = {}) {
  return useQuery({
    queryKey: notesKeys.list(filters),
    queryFn: () => notesApi.getAll(filters),
  })
}

export function useNote(id: number) {
  return useQuery({
    queryKey: notesKeys.detail(id),
    queryFn: () => notesApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: NoteRequest) => notesApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesKeys.lists() })
      toast.success("Note created successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to create note")
    },
  })
}

export function useUpdateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: NoteRequest }) =>
      notesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: notesKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: notesKeys.lists() })
      toast.success("Note updated successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to update note")
    },
  })
}

export function useToggleNotePin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => notesApi.togglePin(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: notesKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: notesKeys.lists() })
      toast.success("Note updated successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to update note")
    },
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => notesApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: notesKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: notesKeys.lists() })
      toast.success("Note deleted successfully")
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? "Failed to delete note")
    },
  })
}

