import { useState } from "react"
import { Link } from "react-router-dom"
import * as Dialog from "@radix-ui/react-dialog"
import * as Tabs from "@radix-ui/react-tabs"
import { X, DollarSign, TrendingUp, Calendar, Building2, User, UserCheck, ExternalLink } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  useOpportunity,
  useUpdateOpportunity,
} from "@/features/opportunities/hooks/useOpportunities"
import { useActivitiesByOpportunity } from "@/features/activities/hooks/useActivities"
import { NoteSection } from "@/features/notes/components/NoteSection"
import { Modal } from "@/components/ui/Modal"
import { LoadingSpinner } from "@/components/common/LoadingSpinner"
import { Badge } from "@/components/ui/Badge"
import { OpportunityForm } from "./OpportunityForm"
import { CloseOpportunityModal } from "./CloseOpportunityModal"
import type { OpportunityRequest } from "@/types/opportunity"

interface OpportunityDrawerProps {
  opportunityId: number | null
  onClose: () => void
}

const activityTypeLabel: Record<string, string> = {
  CALL: "Llamada",
  EMAIL: "Email",
  MEETING: "Reunión",
  NOTE: "Nota",
  OTHER: "Otro",
}

export function OpportunityDrawer({ opportunityId, onClose }: OpportunityDrawerProps) {
  const [showEdit, setShowEdit] = useState(false)
  const [showClose, setShowClose] = useState(false)

  const { data: opp, isLoading } = useOpportunity(opportunityId)
  const { data: activitiesData } = useActivitiesByOpportunity(opportunityId ?? 0)
  const updateOpportunity = useUpdateOpportunity()

  const activities = (activitiesData as any)?.content ?? (Array.isArray(activitiesData) ? activitiesData : [])

  const handleEdit = (data: OpportunityRequest) => {
    if (!opp) return
    updateOpportunity.mutate(
      { id: opp.id, data },
      { onSuccess: () => setShowEdit(false) }
    )
  }

  const isOpen = !!opportunityId

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
          <Dialog.Content
            className="fixed right-0 top-0 h-full w-[480px] max-w-full bg-background border-l border-border z-50 flex flex-col overflow-hidden shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right duration-300"
          >
            <Dialog.Title className="sr-only">
              {opp?.title ?? "Detalle de oportunidad"}
            </Dialog.Title>
            {isLoading ? (
              <div className="flex items-center justify-center flex-1">
                <LoadingSpinner size="lg" />
              </div>
            ) : opp ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-border flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-base leading-snug">{opp.title}</p>
                    {opp.currentStageName && (
                      <div className="mt-1">
                        <Badge
                          variant="primary"
                          style={{
                            backgroundColor: opp.currentStageColor
                              ? `${opp.currentStageColor}20`
                              : undefined,
                            color: opp.currentStageColor ?? undefined,
                            borderColor: opp.currentStageColor ?? undefined,
                          }}
                        >
                          {opp.currentStageName}
                        </Badge>
                      </div>
                    )}
                  </div>
                  <Dialog.Close asChild>
                    <button
                      className="shrink-0 rounded p-1 hover:bg-accent text-muted-foreground hover:text-foreground"
                      onClick={onClose}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Info grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
                      <p className="text-xs text-muted-foreground mb-0.5">Monto</p>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                        {opp.amount != null ? opp.amount.toLocaleString() : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
                      <p className="text-xs text-muted-foreground mb-0.5">Probabilidad</p>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                        {opp.probability != null ? `${opp.probability}%` : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
                      <p className="text-xs text-muted-foreground mb-0.5">Monto ponderado</p>
                      <p className="text-sm font-medium">
                        {opp.weightedAmount != null ? `$${opp.weightedAmount.toLocaleString()}` : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2">
                      <p className="text-xs text-muted-foreground mb-0.5">Cierre estimado</p>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        {opp.expectedCloseDate
                          ? format(new Date(opp.expectedCloseDate), "dd MMM yyyy", { locale: es })
                          : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Relations */}
                  <div className="space-y-2 text-sm">
                    {opp.companyName && (
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="text-muted-foreground">Empresa:</span>
                        {opp.companyId ? (
                          <Link
                            to={`/companies/${opp.companyId}`}
                            className="text-primary hover:underline"
                            onClick={onClose}
                          >
                            {opp.companyName}
                          </Link>
                        ) : (
                          <span>{opp.companyName}</span>
                        )}
                      </div>
                    )}
                    {opp.primaryContactName && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="text-muted-foreground">Contacto:</span>
                        {opp.primaryContactId ? (
                          <Link
                            to={`/contacts/${opp.primaryContactId}`}
                            className="text-primary hover:underline"
                            onClick={onClose}
                          >
                            {opp.primaryContactName}
                          </Link>
                        ) : (
                          <span>{opp.primaryContactName}</span>
                        )}
                      </div>
                    )}
                    {opp.assignedToName && (
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="text-muted-foreground">Asignado:</span>
                        <span>{opp.assignedToName}</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {opp.description && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Descripción</p>
                      <p className="text-sm whitespace-pre-wrap">{opp.description}</p>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setShowEdit(true)}
                      className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                    >
                      Editar
                    </button>
                    {!opp.isClosed && (
                      <button
                        onClick={() => setShowClose(true)}
                        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                      >
                        Cerrar
                      </button>
                    )}
                    <Link
                      to={`/opportunities/${opp.id}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                    >
                      Ver detalle completo
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                  {/* Tabs: Actividades / Notas */}
                  <Tabs.Root defaultValue="activities">
                    <Tabs.List className="flex border-b border-border mb-3">
                      <Tabs.Trigger
                        value="activities"
                        className="px-3 py-1.5 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary -mb-px"
                      >
                        Actividades
                      </Tabs.Trigger>
                      <Tabs.Trigger
                        value="notes"
                        className="px-3 py-1.5 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary -mb-px"
                      >
                        Notas
                      </Tabs.Trigger>
                    </Tabs.List>

                    <Tabs.Content value="activities">
                      {activities.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          Sin actividades registradas
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {activities.map((a: any) => (
                            <li key={a.id} className="rounded-md border border-border p-2.5">
                              <div className="flex items-center justify-between mb-0.5">
                                <span className="text-xs font-medium">
                                  {activityTypeLabel[a.type] ?? a.type}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {a.activityDate
                                    ? format(new Date(a.activityDate), "dd MMM yyyy", { locale: es })
                                    : ""}
                                </span>
                              </div>
                              <p className="text-sm">{a.subject}</p>
                              {a.description && (
                                <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Tabs.Content>

                    <Tabs.Content value="notes">
                      <NoteSection opportunityId={opp.id} />
                    </Tabs.Content>
                  </Tabs.Root>
                </div>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Edit modal */}
      {opp && (
        <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Editar oportunidad">
          <OpportunityForm
            defaultValues={{
              title: opp.title,
              amount: opp.amount,
              expectedCloseDate: opp.expectedCloseDate,
              description: opp.description,
              companyId: opp.companyId,
              primaryContactId: opp.primaryContactId,
              assignedToId: opp.assignedToId,
              currentStageId: opp.currentStageId,
            }}
            onSubmit={handleEdit}
            isLoading={updateOpportunity.isPending}
          />
        </Modal>
      )}

      {/* Close modal */}
      <CloseOpportunityModal
        open={showClose}
        onClose={() => setShowClose(false)}
        opportunity={opp ?? null}
      />
    </>
  )
}
