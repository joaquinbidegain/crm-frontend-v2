import { useDraggable } from "@dnd-kit/core"
import { Building2, DollarSign, TrendingUp, Calendar, User, Pencil, CheckCircle } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Badge } from "@/components/ui/Badge"
import type { OpportunityResponse } from "@/types/opportunity"

interface OpportunityCardProps {
  opportunity: OpportunityResponse
  onOpenDrawer: (opp: OpportunityResponse) => void
  onClose: (opp: OpportunityResponse) => void
  onEdit: (opp: OpportunityResponse) => void
  isDragging?: boolean
}

export function OpportunityCard({
  opportunity: opp,
  onOpenDrawer,
  onClose,
  onEdit,
}: OpportunityCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging: dndDragging } = useDraggable({
    id: `opportunity-${opp.id}`,
    data: { opportunity: opp },
  })

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined

  const isOverdue =
    !opp.isClosed &&
    !!opp.expectedCloseDate &&
    new Date(opp.expectedCloseDate) < new Date()

  const cardClass = [
    "relative group rounded-lg border border-border bg-card p-3 shadow-sm cursor-grab select-none transition-shadow",
    dndDragging ? "opacity-50 shadow-xl z-50 cursor-grabbing" : "",
    isOverdue ? "border-destructive/50" : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cardClass}
      onClick={() => onOpenDrawer(opp)}
      {...listeners}
      {...attributes}
    >
      {/* Hover actions */}
      <div className="absolute top-1 right-1 hidden group-hover:flex gap-1 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit(opp)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="rounded p-1 hover:bg-accent text-muted-foreground hover:text-foreground"
          title="Editar"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClose(opp)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="rounded p-1 hover:bg-accent text-green-600 hover:text-green-700"
          title="Cerrar oportunidad"
        >
          <CheckCircle className="h-3 w-3" />
        </button>
      </div>

      {/* Top row: company + overdue badge */}
      <div className="flex items-center gap-1 mb-1 pr-14">
        {opp.companyName && (
          <>
            <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground truncate">{opp.companyName}</span>
          </>
        )}
        {isOverdue && (
          <Badge variant="danger" style={{ fontSize: "10px", padding: "1px 4px", marginLeft: "auto" }}>
            VENCIDA
          </Badge>
        )}
      </div>

      {/* Title */}
      <p className="font-medium text-sm leading-snug mb-1.5 pr-2">{opp.title}</p>

      {/* Amount + probability */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        {opp.amount != null && (
          <span className="flex items-center gap-0.5">
            <DollarSign className="h-3 w-3" />
            {opp.amount.toLocaleString()}
          </span>
        )}
        {opp.probability != null && (
          <span className="flex items-center gap-0.5">
            <TrendingUp className="h-3 w-3" />
            {opp.probability}%
          </span>
        )}
      </div>

      {/* Expected close date */}
      {opp.expectedCloseDate && (
        <div className="flex items-center gap-0.5 mt-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>
            {format(new Date(opp.expectedCloseDate), "dd MMM yyyy", { locale: es })}
          </span>
        </div>
      )}

      {/* Assigned to */}
      {opp.assignedToName && (
        <div className="flex items-center gap-0.5 mt-1 text-xs text-muted-foreground">
          <User className="h-3 w-3" />
          <span className="truncate">{opp.assignedToName}</span>
        </div>
      )}
    </div>
  )
}
