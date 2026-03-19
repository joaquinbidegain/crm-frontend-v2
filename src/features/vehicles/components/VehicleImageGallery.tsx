import { useRef, useState } from "react"
import { Star, Trash2, Upload, Loader2, X } from "lucide-react"
import {
  useVehicleImages,
  useUploadVehicleImage,
  useDeleteVehicleImage,
  useSetPrimaryImage,
} from "../hooks/useVehicles"
import type { VehicleImageResponse } from "@/types/vehicle"

const ACCEPTED = "image/jpeg,image/png,image/webp"
const MAX_MB = 5

interface PendingFile {
  file: File
  preview: string
}

interface Props {
  vehicleId: number
  readonly?: boolean
}

export function VehicleImageGallery({ vehicleId, readonly = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<PendingFile[]>([])

  const { data: images = [] } = useVehicleImages(vehicleId)
  const upload = useUploadVehicleImage(vehicleId)
  const remove = useDeleteVehicleImage(vehicleId)
  const setPrimary = useSetPrimaryImage(vehicleId)

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const valid: PendingFile[] = []
    Array.from(files).forEach(file => {
      if (file.size > MAX_MB * 1024 * 1024) {
        alert(`${file.name} supera el límite de ${MAX_MB}MB`)
        return
      }
      valid.push({ file, preview: URL.createObjectURL(file) })
    })
    setPending(prev => [...prev, ...valid])
    // reset input so same file can be re-selected
    if (inputRef.current) inputRef.current.value = ""
  }

  const removePending = (index: number) => {
    setPending(prev => {
      URL.revokeObjectURL(prev[index].preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleSave = async () => {
    for (const p of pending) {
      await upload.mutateAsync(p.file)
      URL.revokeObjectURL(p.preview)
    }
    setPending([])
  }

  const primary = images.find(i => i.primary)

  return (
    <div className="space-y-3">
      {/* Imagen principal grande */}
      {primary ? (
        <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
          <img src={primary.url} alt="Principal" className="h-full w-full object-cover" />
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-xs text-white">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" /> Principal
          </span>
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
          Sin imagen principal
        </div>
      )}

      {/* Miniaturas guardadas */}
      <div className="flex flex-wrap gap-2">
        {images.map((img: VehicleImageResponse) => (
          <div
            key={img.id}
            className={`group relative h-20 w-20 overflow-hidden rounded-md border-2 transition-colors ${
              img.primary ? "border-primary" : "border-border"
            }`}
          >
            <img src={img.url} alt="" className="h-full w-full object-cover" />
            {!readonly && (
              <div className="absolute inset-0 hidden flex-col items-center justify-center gap-1 bg-black/50 group-hover:flex">
                {!img.primary && (
                  <button
                    onClick={() => setPrimary.mutate(img.id)}
                    disabled={setPrimary.isPending}
                    title="Establecer como principal"
                    className="rounded p-1 text-yellow-400 hover:bg-white/20"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => remove.mutate(img.id)}
                  disabled={remove.isPending}
                  title="Eliminar"
                  className="rounded p-1 text-red-400 hover:bg-white/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}

        {/* Previews pendientes */}
        {pending.map((p, i) => (
          <div key={p.preview} className="group relative h-20 w-20 overflow-hidden rounded-md border-2 border-dashed border-primary/50">
            <img src={p.preview} alt="" className="h-full w-full object-cover opacity-70" />
            <button
              onClick={() => removePending(i)}
              className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {/* Botón agregar */}
        {!readonly && (
          <button
            onClick={() => inputRef.current?.click()}
            className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Upload className="h-5 w-5" />
            <span className="text-xs">Agregar</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {/* Botón guardar */}
      {pending.length > 0 && (
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={upload.isPending}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {upload.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {upload.isPending
              ? "Guardando..."
              : `Guardar ${pending.length} foto${pending.length !== 1 ? "s" : ""}`}
          </button>
          <button
            onClick={() => {
              pending.forEach(p => URL.revokeObjectURL(p.preview))
              setPending([])
            }}
            disabled={upload.isPending}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Cancelar
          </button>
        </div>
      )}

      {(images.length > 0 || pending.length > 0) && pending.length === 0 && (
        <p className="text-xs text-muted-foreground">
          {images.length} foto{images.length !== 1 ? "s" : ""} · Máx {MAX_MB}MB por imagen (JPG, PNG, WEBP)
        </p>
      )}
    </div>
  )
}
