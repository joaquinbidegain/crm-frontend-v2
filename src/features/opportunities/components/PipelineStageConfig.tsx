import { useState } from "react"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Pencil, Trash2, Plus, Lock } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { StageFormModal } from "./StageFormModal"
import {
  usePipelineStages,
  useDeletePipelineStage,
  useReorderPipelineStages,
} from "@/features/opportunities/hooks/usePipelineStages"
import type { PipelineStageResponse } from "@/types/pipelineStage"

interface PipelineStageConfigProps {
  open: boolean
  onClose: () => void
}

interface SortableStageRowProps {
  stage: PipelineStageResponse
  onEdit: (stage: PipelineStageResponse) => void
  onDelete: (stage: PipelineStageResponse) => void
}

function SortableStageRow({ stage, onEdit, onDelete }: SortableStageRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stage.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2"
    >
      <button
        {...listeners}
        {...attributes}
        className="cursor-grab text-muted-foreground hover:text-foreground touch-none"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span
        className="h-3 w-3 rounded-full shrink-0"
        style={{ backgroundColor: stage.color ?? "#6b7280" }}
      />

      <span className="flex-1 text-sm font-medium truncate">{stage.name}</span>

      <span className="text-xs text-muted-foreground shrink-0">
        {stage.defaultProbability}%
      </span>

      {stage.isClosed && (
        <span className="flex items-center gap-0.5 text-xs text-muted-foreground shrink-0">
          <Lock className="h-3 w-3" />
          <span>Cerrada</span>
        </span>
      )}

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onEdit(stage)}
          className="rounded p-1 hover:bg-accent text-muted-foreground hover:text-foreground"
          title="Editar"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onDelete(stage)}
          className="rounded p-1 hover:bg-accent text-muted-foreground hover:text-destructive"
          title="Eliminar"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function PipelineStageConfig({ open, onClose }: PipelineStageConfigProps) {
  const [editStage, setEditStage] = useState<PipelineStageResponse | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteStage, setDeleteStage] = useState<PipelineStageResponse | null>(null)

  const { data: stages = [] } = usePipelineStages()
  const deleteStageHook = useDeletePipelineStage()
  const reorderStages = useReorderPipelineStages()

  const sorted = [...stages].sort((a, b) => a.order - b.order)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = sorted.findIndex((s) => s.id === active.id)
    const newIndex = sorted.findIndex((s) => s.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(sorted, oldIndex, newIndex)
    reorderStages.mutate(reordered.map((s, i) => ({ id: s.id, newOrder: i + 1 })))
  }

  const handleEdit = (stage: PipelineStageResponse) => {
    setEditStage(stage)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditStage(null)
  }

  const handleConfirmDelete = () => {
    if (!deleteStage) return
    deleteStageHook.mutate(deleteStage.id, {
      onSuccess: () => setDeleteStage(null),
      onError: () => setDeleteStage(null),
    })
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Configurar Pipeline">
        <div className="space-y-2">
          {sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No hay etapas configuradas
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sorted.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {sorted.map((stage) => (
                  <SortableStageRow
                    key={stage.id}
                    stage={stage}
                    onEdit={handleEdit}
                    onDelete={(s) => setDeleteStage(s)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}

          <button
            onClick={() => {
              setEditStage(null)
              setShowForm(true)
            }}
            className="w-full flex items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground mt-2"
          >
            <Plus className="h-4 w-4" />
            Nueva etapa
          </button>
        </div>
      </Modal>

      <StageFormModal
        open={showForm}
        onClose={handleCloseForm}
        editStage={editStage}
      />

      <ConfirmDialog
        open={!!deleteStage}
        onOpenChange={(open) => { if (!open) setDeleteStage(null) }}
        title="Eliminar etapa"
        description={`¿Eliminar la etapa "${deleteStage?.name}"? Esta acción no se puede deshacer.`}
        onConfirm={handleConfirmDelete}
        variant="destructive"
        confirmLabel="Eliminar"
      />
    </>
  )
}
