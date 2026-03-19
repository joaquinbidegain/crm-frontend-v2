import { useForm } from "react-hook-form"
import type { VehicleReservationRequest } from "@/types/vehicle"

interface Props {
  vehicleId: number
  onSubmit: (data: VehicleReservationRequest) => void
  isLoading?: boolean
}

export function VehicleReservationForm({ vehicleId, onSubmit, isLoading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<VehicleReservationRequest>({
    defaultValues: { vehicleId },
  })

  const inputCls =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
  const labelCls = "mb-1 block text-sm font-medium"

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <input type="hidden" {...register("vehicleId", { valueAsNumber: true })} />

      <div>
        <label className={labelCls}>ID del contacto *</label>
        <input
          type="number"
          {...register("contactId", { required: true, valueAsNumber: true })}
          placeholder="ID del contacto"
          className={inputCls}
        />
        {errors.contactId && <p className="mt-1 text-xs text-destructive">Requerido</p>}
      </div>

      <div>
        <label className={labelCls}>ID de la oportunidad (opcional)</label>
        <input
          type="number"
          {...register("opportunityId", { valueAsNumber: true })}
          placeholder="ID de la oportunidad"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Vence el</label>
        <input
          type="datetime-local"
          {...register("expiresAt")}
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Notas</label>
        <textarea
          {...register("notes")}
          rows={2}
          placeholder="Condiciones de la reserva..."
          className={inputCls}
        />
      </div>

      <div className="flex justify-end border-t border-border pt-3">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? "Reservando..." : "Crear reserva"}
        </button>
      </div>
    </form>
  )
}
