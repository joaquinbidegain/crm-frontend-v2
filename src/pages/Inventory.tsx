import { useState } from "react"
import * as Tabs from "@radix-ui/react-tabs"
import { Plus, Package, MapPin, ArrowDownUp, AlertTriangle } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useCatalogItems,
  useCatalogCategories,
  useCreateCatalogItem,
  useUpdateCatalogItem,
  useDeleteCatalogItem,
  useStock,
  useLowStock,
  useStockLocations,
  useRegisterMovement,
  useStockMovements,
} from "@/features/inventory/hooks/useInventory"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { CatalogItemForm } from "@/features/inventory/components/CatalogItemForm"
import { StockMovementForm } from "@/features/inventory/components/StockMovementForm"
import type { CatalogItemRequest } from "@/types/catalog"
import type { StockMovementRequest } from "@/types/stock"

const MOVEMENT_LABELS: Record<string, string> = {
  INBOUND: "Entrada",
  OUTBOUND: "Salida",
  ADJUSTMENT: "Ajuste",
  TRANSFER: "Traslado",
}

const MOVEMENT_COLORS: Record<string, string> = {
  INBOUND: "success",
  OUTBOUND: "danger",
  ADJUSTMENT: "warning",
  TRANSFER: "primary",
}

export function Inventory() {
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [showCreateItem, setShowCreateItem] = useState(false)
  const [editItem, setEditItem] = useState<{ id: number; data: CatalogItemRequest } | null>(null)
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)
  const [showMovement, setShowMovement] = useState(false)

  const { data: catalogData, isLoading: loadingCatalog } = useCatalogItems({
    search: search || undefined,
    category: categoryFilter,
    active: true,
    size: 50,
  })
  const items = catalogData?.content ?? []

  const { data: categories = [] } = useCatalogCategories()
  const { data: stockData, isLoading: loadingStock } = useStock()
  const stockItems = stockData?.content ?? []
  const { data: lowStockItems = [] } = useLowStock()
  const { data: locations = [] } = useStockLocations()
  const { data: movementsData } = useStockMovements()
  const movements = movementsData?.content ?? []

  const createItem = useCreateCatalogItem()
  const updateItem = useUpdateCatalogItem()
  const deleteItem = useDeleteCatalogItem()
  const registerMovement = useRegisterMovement()

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Inventario</h1>
          {lowStockItems.length > 0 && (
            <p className="mt-1 flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              {lowStockItems.length} ítem{lowStockItems.length > 1 ? "s" : ""} con stock bajo
            </p>
          )}
        </div>
      </div>

      <Tabs.Root defaultValue="catalog">
        <Tabs.List className="mb-4 flex border-b border-border">
          {[
            { value: "catalog", label: "Catálogo", icon: Package },
            { value: "stock", label: "Stock", icon: MapPin },
            { value: "movements", label: "Movimientos", icon: ArrowDownUp },
          ].map(({ value, label, icon: Icon }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground"
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {/* ==================== CATÁLOGO ==================== */}
        <Tabs.Content value="catalog">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Buscar por nombre o SKU..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-64 rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setCategoryFilter(undefined)}
                className={`rounded-md px-2.5 py-1 text-xs transition-colors ${!categoryFilter ? "bg-primary text-primary-foreground" : "border border-border hover:bg-accent"}`}
              >
                Todos
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md px-2.5 py-1 text-xs transition-colors ${categoryFilter === cat ? "bg-primary text-primary-foreground" : "border border-border hover:bg-accent"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowCreateItem(true)}
              className="ml-auto inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo ítem
            </button>
          </div>

          {loadingCatalog ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No hay ítems en el catálogo.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Nombre</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">SKU</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Categoría</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Precio base</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Unidad</th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map(item => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.sku ?? "—"}</td>
                      <td className="px-4 py-3">
                        {item.category ? (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{item.category}</span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {item.basePrice != null
                          ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(item.basePrice)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit ?? "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setEditItem({ id: item.id, data: { name: item.name, description: item.description, sku: item.sku, basePrice: item.basePrice, unit: item.unit, category: item.category } })}
                          className="mr-2 text-xs text-primary hover:underline"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setDeleteItemId(item.id)}
                          className="text-xs text-destructive hover:underline"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Tabs.Content>

        {/* ==================== STOCK ==================== */}
        <Tabs.Content value="stock">
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowMovement(true)}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar movimiento
            </button>
          </div>

          {lowStockItems.length > 0 && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                Stock bajo
              </p>
              <div className="flex flex-wrap gap-2">
                {lowStockItems.map(s => (
                  <span key={s.id} className="rounded-md bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                    {s.catalogItem.name} — {s.quantity}/{s.minStock}
                  </span>
                ))}
              </div>
            </div>
          )}

          {loadingStock ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : stockItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No hay registros de stock. Registra un movimiento de entrada para comenzar.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Ítem</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Ubicación</th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Cantidad</th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Mínimo</th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Actualizado</th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stockItems.map(s => (
                    <tr key={s.id} className={`hover:bg-muted/30 ${s.belowMinimum ? "bg-amber-50/50 dark:bg-amber-900/10" : ""}`}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{s.catalogItem.name}</p>
                        {s.catalogItem.sku && <p className="text-xs text-muted-foreground">{s.catalogItem.sku}</p>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{s.location.name}</td>
                      <td className="px-4 py-3 text-center font-semibold">{s.quantity}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{s.minStock}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {format(new Date(s.updatedAt), "dd MMM yyyy HH:mm", { locale: es })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {s.belowMinimum ? (
                          <Badge variant="warning">Stock bajo</Badge>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Tabs.Content>

        {/* ==================== MOVIMIENTOS ==================== */}
        <Tabs.Content value="movements">
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowMovement(true)}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar movimiento
            </button>
          </div>

          {movements.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No hay movimientos registrados.</p>
          ) : (
            <ul className="space-y-2">
              {movements.map(m => (
                <li key={m.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={MOVEMENT_COLORS[m.type] as any}>{MOVEMENT_LABELS[m.type]}</Badge>
                      <span className="font-medium">{m.catalogItem.name}</span>
                      <span className="text-sm font-semibold">×{m.quantity}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(m.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>{m.location.name}</span>
                    {m.targetLocation && <span>→ {m.targetLocation.name}</span>}
                    {m.reason && <span>· {m.reason}</span>}
                    {m.createdBy && <span>· {m.createdBy.fullName}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tabs.Content>
      </Tabs.Root>

      {/* Modals */}
      <Modal open={showCreateItem} onClose={() => setShowCreateItem(false)} title="Nuevo ítem de catálogo">
        <CatalogItemForm
          onSubmit={data => createItem.mutate(data, { onSuccess: () => setShowCreateItem(false) })}
          isLoading={createItem.isPending}
        />
      </Modal>

      <Modal open={!!editItem} onClose={() => setEditItem(null)} title="Editar ítem">
        {editItem && (
          <CatalogItemForm
            defaultValues={editItem.data}
            onSubmit={data => updateItem.mutate({ id: editItem.id, data }, { onSuccess: () => setEditItem(null) })}
            isLoading={updateItem.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleteItemId !== null}
        onOpenChange={open => !open && setDeleteItemId(null)}
        title="Eliminar ítem"
        description="El ítem se marcará como inactivo. Esta acción no elimina el historial de stock."
        confirmLabel="Eliminar"
        variant="destructive"
        onConfirm={() => deleteItem.mutate(deleteItemId!, { onSuccess: () => setDeleteItemId(null) })}
      />

      <Modal open={showMovement} onClose={() => setShowMovement(false)} title="Registrar movimiento de stock">
        <StockMovementForm
          onSubmit={data => registerMovement.mutate(data, { onSuccess: () => setShowMovement(false) })}
          isLoading={registerMovement.isPending}
        />
      </Modal>
    </div>
  )
}
