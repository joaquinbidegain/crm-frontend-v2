/**
 * Centralized query keys for all entities.
 *
 * Usage:
 *   import { queryKeys } from "@/lib/queryKeys"
 *   queryClient.invalidateQueries({ queryKey: queryKeys.companies.lists() })
 *
 * Each feature's hook file exports its own *Keys object for backwards
 * compatibility. New code should import from here instead.
 */

export const queryKeys = {
  companies: {
    all: ["companies"] as const,
    lists: () => [...queryKeys.companies.all, "list"] as const,
    list: (filters: object) => [...queryKeys.companies.lists(), filters] as const,
    details: () => [...queryKeys.companies.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.companies.details(), id] as const,
    timeline: (id: number) => [...queryKeys.companies.detail(id), "timeline"] as const,
  },

  contacts: {
    all: ["contacts"] as const,
    lists: () => [...queryKeys.contacts.all, "list"] as const,
    list: (filters: object) => [...queryKeys.contacts.lists(), filters] as const,
    details: () => [...queryKeys.contacts.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.contacts.details(), id] as const,
    timeline: (id: number) => [...queryKeys.contacts.detail(id), "timeline"] as const,
    byCompany: (companyId: number, filters: object) =>
      [...queryKeys.contacts.lists(), "company", companyId, filters] as const,
  },

  opportunities: {
    all: ["opportunities"] as const,
    lists: () => [...queryKeys.opportunities.all, "list"] as const,
    list: (filters: object) => [...queryKeys.opportunities.lists(), filters] as const,
    details: () => [...queryKeys.opportunities.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.opportunities.details(), id] as const,
    pipeline: () => [...queryKeys.opportunities.all, "pipeline"] as const,
    metrics: () => [...queryKeys.opportunities.all, "metrics"] as const,
  },

  pipelineStages: {
    all: ["pipeline-stages"] as const,
    lists: () => [...queryKeys.pipelineStages.all, "list"] as const,
    list: () => [...queryKeys.pipelineStages.lists()] as const,
    details: () => [...queryKeys.pipelineStages.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.pipelineStages.details(), id] as const,
  },

  activities: {
    all: ["activities"] as const,
    lists: () => [...queryKeys.activities.all, "list"] as const,
    list: (filters: object) => [...queryKeys.activities.lists(), filters] as const,
    details: () => [...queryKeys.activities.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.activities.details(), id] as const,
    byContact: (contactId: number, filters: object) =>
      [...queryKeys.activities.lists(), "contact", contactId, filters] as const,
    byCompany: (companyId: number, filters: object) =>
      [...queryKeys.activities.lists(), "company", companyId, filters] as const,
    byOpportunity: (opportunityId: number, filters: object) =>
      [...queryKeys.activities.lists(), "opportunity", opportunityId, filters] as const,
  },

  tasks: {
    all: ["tasks"] as const,
    lists: () => [...queryKeys.tasks.all, "list"] as const,
    list: (filters: object) => [...queryKeys.tasks.lists(), filters] as const,
    details: () => [...queryKeys.tasks.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.tasks.details(), id] as const,
    overdue: () => [...queryKeys.tasks.all, "overdue"] as const,
    byAssigned: (userId: number, filters: object) =>
      [...queryKeys.tasks.lists(), "assigned", userId, filters] as const,
  },

  notes: {
    all: ["notes"] as const,
    lists: () => [...queryKeys.notes.all, "list"] as const,
    list: (filters: object) => [...queryKeys.notes.lists(), filters] as const,
    details: () => [...queryKeys.notes.all, "detail"] as const,
    detail: (id: number) => [...queryKeys.notes.details(), id] as const,
  },

  dashboard: {
    all: ["dashboard"] as const,
    sales: (params: object) => [...queryKeys.dashboard.all, "sales", params] as const,
    teamActivity: (params: object) =>
      [...queryKeys.dashboard.all, "team-activity", params] as const,
    conversionRates: (params: object) =>
      [...queryKeys.dashboard.all, "conversion-rates", params] as const,
    topPerformers: (params: object) =>
      [...queryKeys.dashboard.all, "top-performers", params] as const,
    userPerformance: (userId: number, params: object) =>
      [...queryKeys.dashboard.all, "user-performance", userId, params] as const,
    topCompanies: (limit?: number) =>
      [...queryKeys.dashboard.all, "top-companies", limit] as const,
    forecast: (months?: number) =>
      [...queryKeys.dashboard.all, "forecast", months] as const,
    overview: () => [...queryKeys.dashboard.all, "overview"] as const,
  },
} as const
