import { useDroppable } from "@dnd-kit/core"
import { Plus, Inbox, Lock } from "lucide-react"
import { OpportunityCard } from "./OpportunityCard"
import type { PipelineStageResponse } from "@/types/pipelineStage"
import type { OpportunityResponse } from "@/types/opportunity"

interface PipelineColumnProps {
  stage: PipelineStageResponse
  opportunities: OpportunityResponse[]
  totalAmount: number
  onOpenDrawer: (opp: OpportunityResponse) => void
  onCloseOpportunity: (opp: OpportunityResponse) => void
  onEditOpportunity: (opp: OpportunityResponse) => void
  onAddNew: (stageId: number) => void
  isClosedStage: boolean
}

export function PipelineColumn({
  stage,
  opportunities,
  totalAmount,
  onOpenDrawer,
  onCloseOpportunity,
  onEditOpportunity,
  onAddNew,
  isClosedStage,
}: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `stage-${stage.id}` })

  const containerClass = [
    "min-w-[280px] max-w-[280px] flex flex-col rounded-lg border border-border bg-muted/30",
    isOver ? "ring-2 ring-primary/50 bg-primary/5" : "",
    isClosedStage ? "opacity-75" : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div ref={setNodeRef} className={containerClass}>
      {/* Header */}
      <div className="p-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: stage.color ?? "#6b7280" }}
            />
            <span className="font-medium text-sm truncate">{stage.name}</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground shrink-0">
              {opportunities.length}
            </span>
            {isClosedStage && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground shrink-0">
                <Lock className="h-3 w-3" />
              </span>
            )}
          </div>
          {totalAmount > 0 && (
            <span className="text-xs text-muted-foreground shrink-0 ml-2">
              ${totalAmount.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-320px)]">
        {opportunities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Inbox className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-xs">Sin oportunidades</p>
          </div>
        ) : (
          opportunities.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              onOpenDrawer={onOpenDrawer}
              onClose={onCloseOpportunity}
              onEdit={onEditOpportunity}
            />
          ))
        )}
      </div>

      {/* Footer */}
      {!isClosedStage && (
        <div className="p-2 border-t border-border">
          <button
            onClick={() => onAddNew(stage.id)}
            className="w-full flex items-center justify-center gap-1 rounded-md py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Plus className="h-3 w-3" />
            Agregar
          </button>
        </div>
      )}
    </div>
  )
}
