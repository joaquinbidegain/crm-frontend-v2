import { useState, useMemo } from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core"
import { Plus, Settings } from "lucide-react"
import { toast } from "sonner"
import {
  usePipelineView,
  useMoveOpportunityToStage,
  useCreateOpportunity,
  useUpdateOpportunity,
} from "@/features/opportunities/hooks/useOpportunities"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { ErrorMessage } from "@/components/common/ErrorMessage"
import { Modal } from "@/components/ui/Modal"
import { OpportunityForm } from "@/features/opportunities/components/OpportunityForm"
import { PipelineColumn } from "@/features/opportunities/components/PipelineColumn"
import { PipelineMetrics } from "@/features/opportunities/components/PipelineMetrics"
import { PipelineFilters, defaultFilters } from "@/features/opportunities/components/PipelineFilters"
import { OpportunityDrawer } from "@/features/opportunities/components/OpportunityDrawer"
import { CloseOpportunityModal } from "@/features/opportunities/components/CloseOpportunityModal"
import { PipelineStageConfig } from "@/features/opportunities/components/PipelineStageConfig"
import type { PipelineFiltersState } from "@/features/opportunities/components/PipelineFilters"
import type { OpportunityRequest, OpportunityResponse, PipelineViewDTO } from "@/types/opportunity"
import { Role } from "@/types/user"

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------
function PipelineSkeleton() {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="min-w-[280px] rounded-lg border border-border bg-muted/30 p-3">
          <div className="mb-3 h-5 w-24 animate-pulse rounded bg-muted" />
          <div className="space-y-2">
            {[1, 2, 3].map((j) => (
              <div key={j} className="h-24 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Filter logic
// ---------------------------------------------------------------------------
function applyFilters(
  pipelineData: PipelineViewDTO,
  filters: PipelineFiltersState
): PipelineViewDTO["stages"] {
  const now = new Date()

  return pipelineData.stages.map((s) => {
    const filtered = s.opportunities.filter((opp) => {
      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const matchTitle = opp.title.toLowerCase().includes(q)
        const matchCompany = (opp.companyName ?? "").toLowerCase().includes(q)
        if (!matchTitle && !matchCompany) return false
      }

      // Assigned to
      if (filters.assignedToId !== null && opp.assignedToId !== filters.assignedToId) {
        return false
      }

      // Close date preset
      if (filters.closeDatePreset !== "all" && opp.expectedCloseDate) {
        const closeDate = new Date(opp.expectedCloseDate)
        if (filters.closeDatePreset === "next7") {
          const limit = new Date(now)
          limit.setDate(limit.getDate() + 7)
          if (closeDate < now || closeDate > limit) return false
        } else if (filters.closeDatePreset === "next30") {
          const limit = new Date(now)
          limit.setDate(limit.getDate() + 30)
          if (closeDate < now || closeDate > limit) return false
        } else if (filters.closeDatePreset === "overdue") {
          if (opp.isClosed || closeDate >= now) return false
        } else if (filters.closeDatePreset === "custom") {
          if (filters.customStart && opp.expectedCloseDate < filters.customStart) return false
          if (filters.customEnd && opp.expectedCloseDate > filters.customEnd) return false
        }
      } else if (filters.closeDatePreset === "overdue" && !opp.expectedCloseDate) {
        return false
      }

      // Amount
      if (filters.minAmount !== "") {
        if ((opp.amount ?? 0) < Number(filters.minAmount)) return false
      }
      if (filters.maxAmount !== "") {
        if ((opp.amount ?? 0) > Number(filters.maxAmount)) return false
      }

      return true
    })

    const totalAmount = filtered.reduce((sum, o) => sum + (o.amount ?? 0), 0)
    return { ...s, opportunities: filtered, count: filtered.length, totalAmount }
  })
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export function Pipeline() {
  const [selectedOpportunity, setSelectedOpportunity] = useState<OpportunityResponse | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [createWithStageId, setCreateWithStageId] = useState<number | null>(null)
  const [showClose, setShowClose] = useState<OpportunityResponse | null>(null)
  const [showEdit, setShowEdit] = useState<OpportunityResponse | null>(null)
  const [showStageConfig, setShowStageConfig] = useState(false)
  const [filters, setFilters] = useState<PipelineFiltersState>(defaultFilters)
  const [activeId, setActiveId] = useState<string | null>(null)

  const { data: pipelineData, isLoading, error, refetch } = usePipelineView()
  const { user } = useAuth()
  const moveStage = useMoveOpportunityToStage()
  const createOpportunity = useCreateOpportunity()
  const updateOpportunity = useUpdateOpportunity()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  // Filtered stages
  const filteredStages = useMemo(() => {
    if (!pipelineData?.stages) return []
    return applyFilters(pipelineData as PipelineViewDTO, filters)
  }, [pipelineData, filters])

  // Available users extracted from pipeline
  const availableUsers = useMemo(() => {
    if (!pipelineData?.stages) return []
    const map = new Map<number, string>()
    for (const { opportunities } of pipelineData.stages) {
      for (const opp of opportunities) {
        if (opp.assignedToId && opp.assignedToName) {
          map.set(opp.assignedToId, opp.assignedToName)
        }
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [pipelineData])

  // Active opportunity for DragOverlay
  const activeOpp = useMemo(() => {
    if (!activeId || !pipelineData?.stages) return null
    return (
      pipelineData.stages
        .flatMap((s) => s.opportunities)
        .find((o) => `opportunity-${o.id}` === activeId) ?? null
    )
  }, [activeId, pipelineData])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const overId = String(over.id)
    if (!overId.startsWith("stage-")) return

    const targetStageId = Number(overId.replace("stage-", ""))
    const opportunityId = Number(String(active.id).replace("opportunity-", ""))

    if (isNaN(targetStageId) || isNaN(opportunityId)) return

    // Find target stage
    const targetStageData = pipelineData?.stages.find((s) => s.stage.id === targetStageId)
    if (targetStageData?.stage.isClosed) {
      toast.warning("Para cerrar, usa el botón de cierre en la tarjeta")
      return
    }

    // Check if already in target stage
    const currentStageData = pipelineData?.stages.find((s) =>
      s.opportunities.some((o) => o.id === opportunityId)
    )
    if (currentStageData?.stage.id === targetStageId) return

    moveStage.mutate({ id: opportunityId, stageId: targetStageId })
  }

  const handleCreate = (formData: OpportunityRequest) => {
    createOpportunity.mutate(formData, {
      onSuccess: () => {
        setShowCreate(false)
        setCreateWithStageId(null)
      },
    })
  }

  const handleEdit = (formData: OpportunityRequest) => {
    if (!showEdit) return
    updateOpportunity.mutate(
      { id: showEdit.id, data: formData },
      { onSuccess: () => setShowEdit(null) }
    )
  }

  const handleAddNew = (stageId: number) => {
    setCreateWithStageId(stageId)
    setShowCreate(true)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col h-full gap-4 p-4">
        <div className="flex items-center justify-between">
          <div className="h-7 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-36 animate-pulse rounded bg-muted" />
        </div>
        <PipelineSkeleton />
      </div>
    )
  }

  if (error) {
    return <ErrorMessage message="No se pudo cargar el pipeline." onRetry={() => refetch()} />
  }

  const isAdmin = user?.role === Role.ADMIN

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Pipeline</h1>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              onClick={() => setShowStageConfig(true)}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              <Settings className="h-4 w-4" />
              Configurar
            </button>
          )}
          <button
            onClick={() => {
              setCreateWithStageId(null)
              setShowCreate(true)
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Nueva oportunidad
          </button>
        </div>
      </div>

      {/* Metrics */}
      {filteredStages.length > 0 && (
        <PipelineMetrics stages={filteredStages} />
      )}

      {/* Filters */}
      <PipelineFilters
        filters={filters}
        onChange={setFilters}
        availableUsers={availableUsers}
        currentUserId={user?.id ?? 0}
      />

      {/* Board */}
      <div className="flex gap-3 overflow-x-auto pb-4 flex-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {filteredStages.map(({ stage, opportunities, totalAmount }) => (
            <PipelineColumn
              key={stage.id}
              stage={stage}
              opportunities={opportunities}
              totalAmount={totalAmount}
              onOpenDrawer={(opp) => setSelectedOpportunity(opp)}
              onCloseOpportunity={(opp) => setShowClose(opp)}
              onEditOpportunity={(opp) => setShowEdit(opp)}
              onAddNew={handleAddNew}
              isClosedStage={stage.isClosed}
            />
          ))}

          <DragOverlay>
            {activeOpp && (
              <div className="rounded-lg border-2 border-primary bg-card p-3 shadow-2xl opacity-90 rotate-2 w-[270px]">
                <p className="text-xs text-muted-foreground">{activeOpp.companyName}</p>
                <p className="font-medium text-sm">{activeOpp.title}</p>
                {activeOpp.amount != null && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ${activeOpp.amount.toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Drawer */}
      <OpportunityDrawer
        opportunityId={selectedOpportunity?.id ?? null}
        onClose={() => setSelectedOpportunity(null)}
      />

      {/* Close opportunity modal */}
      <CloseOpportunityModal
        open={!!showClose}
        onClose={() => setShowClose(null)}
        opportunity={showClose}
      />

      {/* Edit opportunity modal */}
      {showEdit && (
        <Modal open onClose={() => setShowEdit(null)} title="Editar oportunidad">
          <OpportunityForm
            defaultValues={{
              title: showEdit.title,
              amount: showEdit.amount,
              expectedCloseDate: showEdit.expectedCloseDate,
              description: showEdit.description,
              companyId: showEdit.companyId,
              primaryContactId: showEdit.primaryContactId,
              assignedToId: showEdit.assignedToId,
              currentStageId: showEdit.currentStageId,
            }}
            onSubmit={handleEdit}
            isLoading={updateOpportunity.isPending}
          />
        </Modal>
      )}

      {/* Create opportunity modal */}
      <Modal
        open={showCreate}
        onClose={() => {
          setShowCreate(false)
          setCreateWithStageId(null)
        }}
        title="Nueva oportunidad"
      >
        <OpportunityForm
          defaultValues={
            createWithStageId ? { currentStageId: createWithStageId } : undefined
          }
          onSubmit={handleCreate}
          isLoading={createOpportunity.isPending}
        />
      </Modal>

      {/* Stage config modal (Admin only) */}
      {isAdmin && (
        <PipelineStageConfig
          open={showStageConfig}
          onClose={() => setShowStageConfig(false)}
        />
      )}
    </div>
  )
}
