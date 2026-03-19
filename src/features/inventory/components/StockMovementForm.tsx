import { useForm } from "react-hook-form"
import { useStockLocations, useCatalogItems } from "../hooks/useInventory"
import type { StockMovementRequest, MovementType } from "@/types/stock"

interface Props {
  defaultItemId?: number
  onSubmit: (data: StockMovementRequest) => void
  isLoading?: boolean
}

const MOVEMENT_TYPES: { value: MovementType; label: string }[] = [
  { value: "INBOUND", label: "Entrada (compra/recepción)" },
  { value: "OUTBOUND", label: "Salida (venta/uso)" },
  { value: "ADJUSTMENT", label: "Ajuste (corrección de inventario)" },
  { value: "TRANSFER", label: "Traslado entre ubicaciones" },
]

export function StockMovementForm({ defaultItemId, onSubmit, isLoading }: Props) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<StockMovementRequest>({
    defaultValues: {
      catalogItemId: defaultItemId,
      type: "INBOUND",
      quantity: 1,
    },
  })

  const movementType = watch("type")
  const { data: locations = [] } = useStockLocations()
  const { data: catalogData } = useCatalogItems({ active: true, size: 100 })
  const items = catalogData?.content ?? []

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Ítem *</label>
        <select
          {...register("catalogItemId", { required: "Selecciona un ítem", valueAsNumber: true })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Seleccionar ítem...</option>
          {items.map(item => (
            <option key={item.id} value={item.id}>
              {item.name} {item.sku ? `(${item.sku})` : ""}
            </option>
          ))}
        </select>
        {errors.catalogItemId && <p className="mt-1 text-xs text-destructive">{errors.catalogItemId.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Tipo de movimiento *</label>
        <select
          {...register("type", { required: true })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {MOVEMENT_TYPES.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          {movementType === "ADJUSTMENT" ? "Nueva cantidad absoluta *" : "Cantidad *"}
        </label>
        <input
          type="number"
          min="0"
          {...register("quantity", { required: "La cantidad es obligatoria", valueAsNumber: true, min: 0 })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {errors.quantity && <p className="mt-1 text-xs text-destructive">{errors.quantity.message}</p>}
        {movementType === "ADJUSTMENT" && (
          <p className="mt-1 text-xs text-muted-foreground">El stock quedará establecido en este valor.</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          {movementType === "TRANSFER" ? "Ubicación origen *" : "Ubicación *"}
        </label>
        <select
          {...register("locationId", { required: "Selecciona una ubicación", valueAsNumber: true })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Seleccionar ubicación...</option>
          {locations.map(loc => (
            <option key={loc.id} value={loc.id}>{loc.name}</option>
          ))}
        </select>
        {errors.locationId && <p className="mt-1 text-xs text-destructive">{errors.locationId.message}</p>}
      </div>

      {movementType === "TRANSFER" && (
        <div>
          <label className="mb-1 block text-sm font-medium">Ubicación destino *</label>
          <select
            {...register("targetLocationId", {
              required: movementType === "TRANSFER" ? "Selecciona la ubicación destino" : false,
              valueAsNumber: true,
            })}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Seleccionar ubicación destino...</option>
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>
          {errors.targetLocationId && <p className="mt-1 text-xs text-destructive">{errors.targetLocationId.message}</p>}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium">Motivo / Referencia</label>
        <input
          {...register("reason")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Orden de compra, motivo del ajuste..."
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? "Registrando..." : "Registrar movimiento"}
        </button>
      </div>
    </form>
  )
}
