import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search, Download } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useOpportunities,
  useCreateOpportunity,
} from "@/features/opportunities/hooks/useOpportunities"
import { usePipelineStages } from "@/features/opportunities/hooks/usePipelineStages"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { Badge } from "@/components/ui/Badge"
import { OpportunityForm } from "@/features/opportunities/components/OpportunityForm"
import { useDebounce } from "@/hooks/useDebounce"
import { opportunitiesApi } from "@/features/opportunities/api/opportunitiesApi"
import { exportToCsv } from "@/lib/exportCsv"
import type { OpportunityRequest } from "@/types/opportunity"

export function Opportunities() {
  const [search, setSearch] = useState("")
  const [stageId, setStageId] = useState<number | "">("")
  const [showCreate, setShowCreate] = useState(false)
  const [exporting, setExporting] = useState(false)
  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading, error, refetch } = useOpportunities({
    search: debouncedSearch || undefined,
    stageId: stageId || undefined,
    page: 0,
    size: 50,
  })
  const { data: stages = [] } = usePipelineStages()
  const createOpportunity = useCreateOpportunity()

  const opportunities = data?.content ?? []

  const handleCreate = (formData: OpportunityRequest) => {
    createOpportunity.mutate(formData, {
      onSuccess: () => setShowCreate(false),
    })
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const result = await opportunitiesApi.getAll({ size: 1000, page: 0 })
      const rows = (result.content ?? []).map((o) => ({
        Título: o.title,
        Monto: o.amount ?? "",
        Etapa: o.currentStageName ?? "",
        Cerrado: o.isClosed ? "Sí" : "No",
      }))
      exportToCsv("oportunidades.csv", rows)
    } finally {
      setExporting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <ErrorMessage
        message="No se pudieron cargar las oportunidades."
        onRetry={() => refetch()}
      />
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Oportunidades</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exporting ? "Exportando…" : "Exportar CSV"}
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Nueva oportunidad
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar oportunidades…"
            className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={stageId}
          onChange={(e) => setStageId(e.target.value ? Number(e.target.value) : "")}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Todas las etapas</option>
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-lg border border-border bg-card">
        {opportunities.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            {search || stageId
              ? "No se encontraron oportunidades."
              : "No hay oportunidades. Crea la primera."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {opportunities.map((o) => (
              <li key={o.id}>
                <Link
                  to={`/opportunities/${o.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-accent"
                >
                  <div>
                    <span className="font-medium">{o.title}</span>
                    {o.companyName && (
                      <span className="ml-2 text-sm text-muted-foreground">{o.companyName}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    {o.currentStageName && (
                      <Badge
                        variant="muted"
                        className="text-white"
                        style={{ backgroundColor: o.currentStageColor ?? "#6b7280" }}
                      >
                        {o.currentStageName}
                      </Badge>
                    )}
                    {o.amount != null && <span>${o.amount.toLocaleString()}</span>}
                    {o.expectedCloseDate && (
                      <span>
                        {format(new Date(o.expectedCloseDate), "dd MMM yyyy", { locale: es })}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva oportunidad">
        <OpportunityForm onSubmit={handleCreate} isLoading={createOpportunity.isPending} />
      </Modal>
    </div>
  )
}
