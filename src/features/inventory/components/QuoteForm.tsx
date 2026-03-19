import { useFieldArray, useForm } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"
import { useCatalogItems } from "../hooks/useInventory"
import type { QuoteRequest } from "@/types/quote"

interface Props {
  defaultValues?: Partial<QuoteRequest>
  onSubmit: (data: QuoteRequest) => void
  isLoading?: boolean
}

export function QuoteForm({ defaultValues, onSubmit, isLoading }: Props) {
  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<QuoteRequest>({
    defaultValues: {
      items: [{ catalogItemId: 0, quantity: 1, unitPrice: 0, discount: 0 }],
      ...defaultValues,
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "items" })

  const { data: catalogData } = useCatalogItems({ active: true, size: 100 })
  const items = catalogData?.content ?? []
  const watchedItems = watch("items")

  const getTotal = () => {
    return (watchedItems ?? []).reduce((sum, item) => {
      const price = Number(item.unitPrice) || 0
      const qty = Number(item.quantity) || 0
      const disc = Number(item.discount) || 0
      return sum + price * qty * (1 - disc / 100)
    }, 0)
  }

  const handleItemSelect = (index: number, itemId: number) => {
    const selected = items.find(i => i.id === itemId)
    if (selected?.basePrice) {
      setValue(`items.${index}.unitPrice`, selected.basePrice)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium">Válida hasta</label>
          <input
            type="date"
            {...register("validUntil")}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Notas</label>
        <textarea
          {...register("notes")}
          rows={2}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Condiciones, observaciones..."
        />
      </div>

      {/* Items */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium">Ítems *</label>
          <button
            type="button"
            onClick={() => append({ catalogItemId: 0, quantity: 1, unitPrice: 0, discount: 0 })}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <Plus className="h-3 w-3" />
            Agregar ítem
          </button>
        </div>

        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="rounded-md border border-border bg-muted/30 p-3">
              <div className="mb-2 grid grid-cols-[1fr_auto] gap-2">
                <select
                  {...register(`items.${index}.catalogItemId`, {
                    required: true,
                    valueAsNumber: true,
                    onChange: e => handleItemSelect(index, Number(e.target.value)),
                  })}
                  className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value={0}>Seleccionar producto...</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} {item.sku ? `(${item.sku})` : ""}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  className="text-muted-foreground hover:text-destructive disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    {...register(`items.${index}.quantity`, { valueAsNumber: true, min: 1 })}
                    className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Precio unitario</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                    className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Descuento %</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    {...register(`items.${index}.discount`, { valueAsNumber: true })}
                    className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="mt-1.5 text-right text-xs text-muted-foreground">
                Subtotal: {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(
                  (Number(watchedItems?.[index]?.unitPrice) || 0) *
                  (Number(watchedItems?.[index]?.quantity) || 0) *
                  (1 - (Number(watchedItems?.[index]?.discount) || 0) / 100)
                )}
              </div>
            </div>
          ))}
        </div>
        {errors.items && <p className="mt-1 text-xs text-destructive">Agrega al menos un ítem</p>}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <div className="text-sm font-semibold">
          Total: {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(getTotal())}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isLoading ? "Guardando..." : "Guardar cotización"}
        </button>
      </div>
    </form>
  )
}
