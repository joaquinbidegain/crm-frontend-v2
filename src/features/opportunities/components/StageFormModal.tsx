import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Modal } from "@/components/ui/Modal"
import {
  useCreatePipelineStage,
  useUpdatePipelineStage,
} from "@/features/opportunities/hooks/usePipelineStages"
import type { PipelineStageResponse } from "@/types/pipelineStage"

interface StageFormModalProps {
  open: boolean
  onClose: () => void
  editStage?: PipelineStageResponse | null
}

const schema = z.object({
  name: z.string().min(1, "Nombre requerido"),
  color: z.string().default("#6366f1"),
  defaultProbability: z.coerce.number().min(0).max(100),
  isClosed: z.boolean().default(false),
})

type FormValues = z.infer<typeof schema>

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function StageFormModal({ open, onClose, editStage }: StageFormModalProps) {
  const createStage = useCreatePipelineStage()
  const updateStage = useUpdatePipelineStage()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: editStage
      ? {
          name: editStage.name,
          color: editStage.color ?? "#6366f1",
          defaultProbability: editStage.defaultProbability,
          isClosed: editStage.isClosed,
        }
      : {
          name: "",
          color: "#6366f1",
          defaultProbability: 50,
          isClosed: false,
        },
  })

  const isLoading = createStage.isPending || updateStage.isPending

  const onSubmit = (values: FormValues) => {
    if (editStage) {
      updateStage.mutate(
        { id: editStage.id, data: values },
        { onSuccess: () => onClose() }
      )
    } else {
      createStage.mutate(values, { onSuccess: () => onClose() })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editStage ? "Editar etapa" : "Nueva etapa"}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Nombre *</label>
          <input {...register("name")} className={inputClass} placeholder="Ej: Calificación" />
          {errors.name && (
            <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Color</label>
            <div className="flex items-center gap-2">
              <input
                {...register("color")}
                type="color"
                className="h-9 w-16 cursor-pointer rounded-md border border-border bg-background p-1"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Probabilidad por defecto (%)</label>
            <input
              {...register("defaultProbability")}
              type="number"
              min="0"
              max="100"
              className={inputClass}
            />
            {errors.defaultProbability && (
              <p className="mt-1 text-xs text-destructive">{errors.defaultProbability.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              {...register("isClosed")}
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <span className="text-sm font-medium">Es etapa de cierre</span>
          </label>
          <p className="mt-0.5 ml-6 text-xs text-muted-foreground">
            Marcar como etapa final (ganada/perdida)
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? "Guardando…" : editStage ? "Actualizar etapa" : "Crear etapa"}
        </button>
      </form>
    </Modal>
  )
}
