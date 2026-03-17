import { useState } from "react"
import { Pin, PinOff, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useNotes,
  useCreateNote,
  useDeleteNote,
  useToggleNotePin,
} from "@/features/notes/hooks/useNotes"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import type { NoteRequest } from "@/types/note"

interface NoteSectionProps {
  contactId?: number
  companyId?: number
  opportunityId?: number
}

export function NoteSection({ contactId, companyId, opportunityId }: NoteSectionProps) {
  const [content, setContent] = useState("")
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const filters = { contactId, companyId, opportunityId, size: 50 }
  const { data: notes, isLoading } = useNotes(filters)
  const createNote = useCreateNote()
  const deleteNote = useDeleteNote()
  const togglePin = useToggleNotePin()

  const notesList = Array.isArray(notes) ? notes : []

  const handleSave = () => {
    if (!content.trim()) return
    const payload: NoteRequest = {
      content: content.trim(),
      contactId,
      companyId,
      opportunityId,
    }
    createNote.mutate(payload, {
      onSuccess: () => setContent(""),
    })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escribe una nota…"
          rows={3}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={handleSave}
          disabled={!content.trim() || createNote.isPending}
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {createNote.isPending ? "Guardando…" : "Guardar nota"}
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : notesList.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay notas todavía.</p>
      ) : (
        <ul className="space-y-3">
          {notesList.map((note) => (
            <li key={note.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="flex-1 whitespace-pre-wrap text-sm">{note.content}</p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => togglePin.mutate(note.id)}
                    className="rounded p-1 hover:bg-accent"
                    title={note.isPinned ? "Desfijar" : "Fijar"}
                  >
                    {note.isPinned ? (
                      <Pin className="h-4 w-4 text-primary" />
                    ) : (
                      <PinOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  <button
                    onClick={() => setDeleteId(note.id)}
                    className="rounded p-1 hover:bg-accent"
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {format(new Date(note.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
                {note.createdBy && ` · ${note.createdBy.fullName}`}
              </p>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Eliminar nota"
        description="¿Seguro que deseas eliminar esta nota? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={() => {
          if (deleteId !== null) deleteNote.mutate(deleteId)
          setDeleteId(null)
        }}
      />
    </div>
  )
}
