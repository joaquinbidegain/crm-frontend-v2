import type { PipelineViewDTO } from "@/types/opportunity"

interface PipelineMetricsProps {
  stages: PipelineViewDTO["stages"]
}

function fmt(n: number) {
  return `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`
}

export function PipelineMetrics({ stages }: PipelineMetricsProps) {
  let pipelineTotal = 0
  let weighted = 0
  let activeCount = 0
  let totalCount = 0
  let totalValue = 0

  for (const { stage, opportunities } of stages) {
    const isOpen = !stage.isClosed
    for (const opp of opportunities) {
      const amount = opp.amount ?? 0
      const prob = opp.probability ?? stage.defaultProbability ?? 0
      totalCount++
      totalValue += amount
      if (isOpen) {
        pipelineTotal += amount
        weighted += amount * (prob / 100)
        activeCount++
      }
    }
  }

  const dealAvg = activeCount > 0 ? pipelineTotal / activeCount : 0

  const metrics = [
    { label: "Pipeline Total", value: fmt(pipelineTotal) },
    { label: "Ponderado", value: fmt(Math.round(weighted)) },
    { label: "Deal promedio", value: fmt(Math.round(dealAvg)) },
    { label: "Activas", value: String(activeCount) },
    { label: "Total deals", value: String(totalCount) },
    { label: "Valor total", value: fmt(totalValue) },
  ]

  return (
    <div className="flex gap-4 flex-wrap">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="flex-1 min-w-[140px] rounded-lg border border-border bg-card px-4 py-3"
        >
          <p className="text-xs text-muted-foreground">{m.label}</p>
          <p className="text-lg font-semibold mt-0.5">{m.value}</p>
        </div>
      ))}
    </div>
  )
}
