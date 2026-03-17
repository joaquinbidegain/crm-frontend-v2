import { useState, useEffect } from "react"
import { Search, X } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"

export interface PipelineFiltersState {
  assignedToId: number | null
  closeDatePreset: "all" | "next7" | "next30" | "overdue" | "custom"
  customStart: string
  customEnd: string
  minAmount: string
  maxAmount: string
  search: string
}

export const defaultFilters: PipelineFiltersState = {
  assignedToId: null,
  closeDatePreset: "all",
  customStart: "",
  customEnd: "",
  minAmount: "",
  maxAmount: "",
  search: "",
}

interface PipelineFiltersProps {
  filters: PipelineFiltersState
  onChange: (filters: PipelineFiltersState) => void
  availableUsers: Array<{ id: number; name: string }>
  currentUserId: number
}

function countActiveFilters(filters: PipelineFiltersState): number {
  let count = 0
  if (filters.assignedToId !== null) count++
  if (filters.closeDatePreset !== "all") count++
  if (filters.minAmount !== "") count++
  if (filters.maxAmount !== "") count++
  if (filters.search !== "") count++
  return count
}

const inputClass =
  "rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function PipelineFilters({
  filters,
  onChange,
  availableUsers,
  currentUserId,
}: PipelineFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search)
  const debouncedSearch = useDebounce(localSearch, 300)

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ ...filters, search: debouncedSearch })
    }
  }, [debouncedSearch])

  const update = <K extends keyof PipelineFiltersState>(
    key: K,
    value: PipelineFiltersState[K]
  ) => onChange({ ...filters, [key]: value })

  const activeCount = countActiveFilters(filters)
  const hasActive = activeCount > 0

  return (
    <div className="flex flex-wrap gap-3 items-end py-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar…"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className={`${inputClass} pl-8 w-44`}
        />
      </div>

      {/* Assigned to */}
      <div className="flex flex-col gap-0.5">
        <label className="text-xs text-muted-foreground">Asignado a</label>
        <select
          value={filters.assignedToId ?? ""}
          onChange={(e) => {
            const val = e.target.value
            update("assignedToId", val === "" ? null : Number(val))
          }}
          className={inputClass}
        >
          <option value="">Todos</option>
          <option value={currentUserId}>Solo míos</option>
          {availableUsers
            .filter((u) => u.id !== currentUserId)
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
        </select>
      </div>

      {/* Close date preset */}
      <div className="flex flex-col gap-0.5">
        <label className="text-xs text-muted-foreground">Fecha cierre</label>
        <select
          value={filters.closeDatePreset}
          onChange={(e) =>
            update(
              "closeDatePreset",
              e.target.value as PipelineFiltersState["closeDatePreset"]
            )
          }
          className={inputClass}
        >
          <option value="all">Todas las fechas</option>
          <option value="next7">Próximos 7 días</option>
          <option value="next30">Próximos 30 días</option>
          <option value="overdue">Vencidas</option>
          <option value="custom">Rango personalizado</option>
        </select>
      </div>

      {/* Custom date range */}
      {filters.closeDatePreset === "custom" && (
        <>
          <div className="flex flex-col gap-0.5">
            <label className="text-xs text-muted-foreground">Desde</label>
            <input
              type="date"
              value={filters.customStart}
              onChange={(e) => update("customStart", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <label className="text-xs text-muted-foreground">Hasta</label>
            <input
              type="date"
              value={filters.customEnd}
              onChange={(e) => update("customEnd", e.target.value)}
              className={inputClass}
            />
          </div>
        </>
      )}

      {/* Amount range */}
      <div className="flex flex-col gap-0.5">
        <label className="text-xs text-muted-foreground">Monto mín.</label>
        <input
          type="number"
          placeholder="Min $"
          value={filters.minAmount}
          onChange={(e) => update("minAmount", e.target.value)}
          min="0"
          className={`${inputClass} w-28`}
        />
      </div>
      <div className="flex flex-col gap-0.5">
        <label className="text-xs text-muted-foreground">Monto máx.</label>
        <input
          type="number"
          placeholder="Max $"
          value={filters.maxAmount}
          onChange={(e) => update("maxAmount", e.target.value)}
          min="0"
          className={`${inputClass} w-28`}
        />
      </div>

      {/* Clear button */}
      {hasActive && (
        <button
          onClick={() => {
            setLocalSearch("")
            onChange(defaultFilters)
          }}
          className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Limpiar
          <span className="ml-0.5 rounded-full bg-primary text-primary-foreground text-xs px-1.5 py-0.5 leading-none">
            {activeCount}
          </span>
        </button>
      )}
    </div>
  )
}
