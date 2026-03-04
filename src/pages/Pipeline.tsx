import { useOpportunities } from "@/features/opportunities/hooks/useOpportunities"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import type { OpportunityStage } from "@/types/opportunity"

const STAGES: OpportunityStage[] = [
  "LEAD",
  "QUALIFICATION",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
]

const STAGE_LABELS: Record<OpportunityStage, string> = {
  LEAD: "Lead",
  QUALIFICATION: "Calificación",
  PROPOSAL: "Propuesta",
  NEGOTIATION: "Negociación",
  WON: "Ganado",
  LOST: "Perdido",
}

export function Pipeline() {
  const { data, isLoading, error, refetch } = useOpportunities({
    page: 0,
    size: 100,
  })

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
        message="No se pudo cargar el pipeline."
        onRetry={() => refetch()}
      />
    )
  }

  const opportunities = data?.content ?? []
  const byStage = STAGES.map((stage) => ({
    stage,
    label: STAGE_LABELS[stage],
    items: opportunities.filter((o) => o.currentStageName === stage),
  }))

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Pipeline</h1>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {byStage.map(({ stage, label, items }) => (
          <div
            key={stage}
            className="min-w-[280px] rounded-lg border border-border bg-muted/30 p-3"
          >
            <h2 className="mb-3 font-medium text-foreground">{label}</h2>
            <ul className="space-y-2">
              {items.map((o) => (
                <li
                  key={o.id}
                  className="rounded-md border border-border bg-card p-3 text-sm"
                >
                  <p className="font-medium">{o.title}</p>
                  {o.amount != null && (
                    <p className="text-muted-foreground">
                      ${o.amount.toLocaleString()}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
