import { useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { FileText, Download, X } from "lucide-react"
import { useRegisterSale, useDownloadSalePdf, useVehicleSale } from "../hooks/useVehicleSale"
import { useContacts } from "@/features/contacts/hooks/useContacts"
import type { VehicleSaleRequest } from "../api/vehicleSaleApi"
import type { PaymentMethod } from "@/types/vehicle"

interface Props {
  vehicleId: number
  vehicleName: string
  basePrice?: number | null
  onClose: () => void
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  CASH:      "Contado efectivo",
  FINANCING: "Financiamiento",
  TRANSFER:  "Transferencia bancaria",
  CHECK:     "Cheque",
}

const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function SaleModal({ vehicleId, vehicleName, basePrice, onClose }: Props) {
  const { data: contactsPage } = useContacts({ size: 200 })
  const contacts = contactsPage?.content ?? []
  const register = useRegisterSale(vehicleId)
  const { data: existingSale } = useVehicleSale(vehicleId)
  const downloadPdf = useDownloadSalePdf(vehicleId)

  const [form, setForm] = useState<VehicleSaleRequest>({
    contactId: 0,
    salePrice: basePrice ?? 0,
    paymentMethod: "CASH",
    financingBank: "",
    observations: "",
  })

  const [saved, setSaved] = useState(false)
  const [savedSaleNumber, setSavedSaleNumber] = useState<string | null>(null)

  const set = <K extends keyof VehicleSaleRequest>(key: K, value: VehicleSaleRequest[K]) =>
    setForm(p => ({ ...p, [key]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.contactId) return
    const payload = {
      ...form,
      financingBank: form.paymentMethod === "FINANCING" ? form.financingBank : undefined,
    }
    register.mutate(payload, {
      onSuccess: (sale) => {
        setSaved(true)
        setSavedSaleNumber(sale.saleNumber)
      },
    })
  }

  // If sale already exists, show download view
  if (existingSale || saved) {
    const sale = existingSale
    const saleNumber = savedSaleNumber ?? sale?.saleNumber ?? ""
    return (
      <Dialog.Root open onOpenChange={o => { if (!o) onClose() }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <Dialog.Title className="flex items-center gap-2 font-semibold">
                <FileText className="h-5 w-5 text-green-600" />
                Venta registrada
              </Dialog.Title>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-lg border border-green-200 bg-green-50 p-4 mb-5">
              <p className="text-sm font-medium text-green-800">
                Comprobante {saleNumber}
              </p>
              <p className="text-xs text-green-700 mt-0.5">
                {sale ? `${sale.contactName} · $${Number(sale.salePrice).toLocaleString("es-AR")} · ${PAYMENT_LABELS[sale.paymentMethod]}` : "Venta registrada exitosamente."}
              </p>
            </div>

            <button
              onClick={() => downloadPdf.mutate(saleNumber)}
              disabled={downloadPdf.isPending}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {downloadPdf.isPending ? "Generando PDF…" : "Descargar comprobante PDF"}
            </button>

            <button onClick={onClose} className="mt-3 w-full rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted">
              Cerrar
            </button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    )
  }

  return (
    <Dialog.Root open onOpenChange={o => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-1">
            <Dialog.Title className="flex items-center gap-2 font-semibold">
              <FileText className="h-5 w-5 text-primary" />
              Registrar venta
            </Dialog.Title>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground mb-5">{vehicleName}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Comprador */}
            <div>
              <label className="mb-1 block text-xs font-medium">Comprador *</label>
              <select
                className={inputCls}
                value={form.contactId || ""}
                onChange={e => set("contactId", Number(e.target.value))}
                required
              >
                <option value="">Seleccioná un contacto…</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}{c.phone ? ` — ${c.phone}` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Precio */}
            <div>
              <label className="mb-1 block text-xs font-medium">Precio de venta *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={form.salePrice}
                onChange={e => set("salePrice", Number(e.target.value))}
                required
              />
              {basePrice && form.salePrice !== basePrice && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Precio de lista: ${Number(basePrice).toLocaleString("es-AR")}
                </p>
              )}
            </div>

            {/* Forma de pago */}
            <div>
              <label className="mb-1 block text-xs font-medium">Forma de pago *</label>
              <select
                className={inputCls}
                value={form.paymentMethod}
                onChange={e => set("paymentMethod", e.target.value as PaymentMethod)}
                required
              >
                {(Object.entries(PAYMENT_LABELS) as [PaymentMethod, string][]).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            {/* Banco (solo si es financiamiento) */}
            {form.paymentMethod === "FINANCING" && (
              <div>
                <label className="mb-1 block text-xs font-medium">Banco / Financiera *</label>
                <input
                  className={inputCls}
                  placeholder="Ej: Banco Nación, BBVA…"
                  value={form.financingBank ?? ""}
                  onChange={e => set("financingBank", e.target.value)}
                  required
                />
              </div>
            )}

            {/* Observaciones */}
            <div>
              <label className="mb-1 block text-xs font-medium">Observaciones</label>
              <textarea
                className={`${inputCls} resize-none`}
                rows={3}
                placeholder="Condiciones particulares, garantías, etc."
                value={form.observations ?? ""}
                onChange={e => set("observations", e.target.value)}
              />
            </div>

            {register.isError && (
              <p className="text-sm text-destructive">
                Error al registrar la venta. Verificá los datos.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={register.isPending || !form.contactId}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {register.isPending ? "Registrando…" : "Registrar venta"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
