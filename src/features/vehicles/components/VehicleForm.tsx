import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { useStockLocations } from "@/features/inventory/hooks/useInventory"
import type { VehicleRequest, VehicleCondition, FuelType, TransmissionType } from "@/types/vehicle"

const CONDITIONS: { value: VehicleCondition; label: string }[] = [
  { value: "NEW", label: "Nuevo" },
  { value: "USED", label: "Usado" },
]

const FUEL_TYPES: { value: FuelType; label: string }[] = [
  { value: "GASOLINE", label: "Nafta" },
  { value: "DIESEL", label: "Diésel" },
  { value: "ELECTRIC", label: "Eléctrico" },
  { value: "HYBRID", label: "Híbrido" },
]

const TRANSMISSIONS: { value: TransmissionType; label: string }[] = [
  { value: "MANUAL", label: "Manual" },
  { value: "AUTOMATIC", label: "Automática" },
  { value: "CVT", label: "CVT" },
]

interface Props {
  defaultValues?: Partial<VehicleRequest>
  onSubmit: (data: VehicleRequest) => void
  isLoading?: boolean
}

export function VehicleForm({ defaultValues, onSubmit, isLoading }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<VehicleRequest>({
    defaultValues: {
      active: true,
      condition: "USED",
      ...defaultValues,
    },
  })

  const { data: locationsData } = useStockLocations(true)
  const locations = locationsData ?? []

  const make = watch("make")
  const model = watch("model")
  const version = watch("version")
  const year = watch("year")

  // Auto-generate display name from vehicle fields
  useEffect(() => {
    if (!defaultValues?.name && (make || model)) {
      const parts = [make, model, version, year].filter(Boolean)
      setValue("name", parts.join(" "))
    }
  }, [make, model, version, year, defaultValues?.name, setValue])

  const inputCls =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
  const selectCls =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
  const labelCls = "mb-1 block text-sm font-medium"

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Make / Model / Version */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Marca *</label>
          <input
            {...register("make", { required: true })}
            placeholder="Toyota, Ford..."
            className={inputCls}
          />
          {errors.make && <p className="mt-1 text-xs text-destructive">Requerido</p>}
        </div>
        <div>
          <label className={labelCls}>Modelo *</label>
          <input
            {...register("model", { required: true })}
            placeholder="Corolla, Ranger..."
            className={inputCls}
          />
          {errors.model && <p className="mt-1 text-xs text-destructive">Requerido</p>}
        </div>
        <div>
          <label className={labelCls}>Versión</label>
          <input
            {...register("version")}
            placeholder="XEI, 4x4..."
            className={inputCls}
          />
        </div>
      </div>

      {/* Year / Color / Mileage */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Año</label>
          <input
            type="number"
            min="1900"
            max="2100"
            {...register("year", { valueAsNumber: true })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Color</label>
          <input {...register("color")} placeholder="Blanco, Negro..." className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Kilometraje</label>
          <input
            type="number"
            min="0"
            {...register("mileage", { valueAsNumber: true })}
            className={inputCls}
          />
        </div>
      </div>

      {/* Condition / FuelType / Transmission */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Condición *</label>
          <select {...register("condition", { required: true })} className={selectCls}>
            {CONDITIONS.map(c => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Combustible</label>
          <select {...register("fuelType")} className={selectCls}>
            <option value="">— Seleccionar —</option>
            {FUEL_TYPES.map(f => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Transmisión</label>
          <select {...register("transmission")} className={selectCls}>
            <option value="">— Seleccionar —</option>
            {TRANSMISSIONS.map(t => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prices / Engine */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Precio de venta</label>
          <input
            type="number"
            step="0.01"
            min="0"
            {...register("basePrice", { valueAsNumber: true })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Precio de costo</label>
          <input
            type="number"
            step="0.01"
            min="0"
            {...register("costPrice", { valueAsNumber: true })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Motor</label>
          <input
            {...register("engineSize")}
            placeholder="2.0L, 1.6T..."
            className={inputCls}
          />
        </div>
      </div>

      {/* VIN / SKU */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>VIN (N° de chasis)</label>
          <input {...register("vin")} placeholder="17 caracteres" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Código interno (SKU)</label>
          <input {...register("sku")} className={inputCls} />
        </div>
      </div>

      {/* Location / Name */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Sucursal / Ubicación</label>
          <select {...register("locationId", { setValueAs: v => v === "" || v === "0" || v === 0 ? null : Number(v) })} className={selectCls}>
            <option value="">— Sin asignar —</option>
            {locations.map((l: { id: number; name: string }) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Nombre (display) *</label>
          <input
            {...register("name", { required: true })}
            placeholder="Auto-generado desde marca/modelo/año"
            className={inputCls}
          />
          {errors.name && <p className="mt-1 text-xs text-destructive">Requerido</p>}
        </div>
      </div>

      {/* Description */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className={labelCls} style={{ marginBottom: 0 }}>Descripción / Observaciones</label>
          <span className={`text-xs ${(watch("description")?.length ?? 0) > 1800 ? "text-destructive" : "text-muted-foreground"}`}>
            {watch("description")?.length ?? 0}/2000
          </span>
        </div>
        <textarea
          {...register("description", { maxLength: 2000 })}
          rows={3}
          className={inputCls}
          placeholder="Equipamiento, accesorios, estado..."
        />
      </div>

      <div className="flex justify-end border-t border-border pt-3">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? "Guardando..." : "Guardar vehículo"}
        </button>
      </div>
    </form>
  )
}
