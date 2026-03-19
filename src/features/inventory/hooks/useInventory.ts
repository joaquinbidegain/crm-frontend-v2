import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { catalogApi } from "../api/catalogApi"
import { stockApi } from "../api/stockApi"
import { quoteApi } from "../api/quoteApi"
import type { CatalogFilters } from "../api/catalogApi"
import type { QuoteFilters } from "../api/quoteApi"
import type { CatalogItemRequest } from "@/types/catalog"
import type { StockMovementRequest, StockLocationRequest } from "@/types/stock"
import type { QuoteRequest, QuoteStatus } from "@/types/quote"

// ==================== QUERY KEYS ====================

export const catalogKeys = {
  all: ["catalog"] as const,
  list: (f?: CatalogFilters) => [...catalogKeys.all, "list", f] as const,
  detail: (id: number) => [...catalogKeys.all, id] as const,
  categories: () => [...catalogKeys.all, "categories"] as const,
}

export const stockKeys = {
  all: ["stock"] as const,
  list: (page?: number) => [...stockKeys.all, "list", page] as const,
  byItem: (itemId: number) => [...stockKeys.all, "item", itemId] as const,
  low: () => [...stockKeys.all, "low"] as const,
  lowCount: () => [...stockKeys.all, "lowCount"] as const,
  locations: () => [...stockKeys.all, "locations"] as const,
  movements: (itemId?: number, locationId?: number) =>
    [...stockKeys.all, "movements", itemId, locationId] as const,
}

export const quoteKeys = {
  all: ["quotes"] as const,
  list: (f?: QuoteFilters) => [...quoteKeys.all, "list", f] as const,
  detail: (id: number) => [...quoteKeys.all, id] as const,
  byOpportunity: (id: number) => [...quoteKeys.all, "opportunity", id] as const,
  byContact: (id: number) => [...quoteKeys.all, "contact", id] as const,
}

// ==================== CATALOG ====================

export function useCatalogItems(filters?: CatalogFilters) {
  return useQuery({
    queryKey: catalogKeys.list(filters),
    queryFn: () => catalogApi.getAll(filters),
  })
}

export function useCatalogItem(id: number) {
  return useQuery({
    queryKey: catalogKeys.detail(id),
    queryFn: () => catalogApi.getById(id),
    enabled: !!id,
  })
}

export function useCatalogCategories() {
  return useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: () => catalogApi.getCategories(),
  })
}

export function useCreateCatalogItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CatalogItemRequest) => catalogApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  })
}

export function useUpdateCatalogItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CatalogItemRequest }) =>
      catalogApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  })
}

export function useDeleteCatalogItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => catalogApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: catalogKeys.all }),
  })
}

// ==================== STOCK ====================

export function useStock(page = 0) {
  return useQuery({
    queryKey: stockKeys.list(page),
    queryFn: () => stockApi.getAllStock(page),
  })
}

export function useStockByItem(itemId: number) {
  return useQuery({
    queryKey: stockKeys.byItem(itemId),
    queryFn: () => stockApi.getStockByItem(itemId),
    enabled: !!itemId,
  })
}

export function useLowStock() {
  return useQuery({
    queryKey: stockKeys.low(),
    queryFn: () => stockApi.getLowStock(),
  })
}

export function useLowStockCount() {
  return useQuery({
    queryKey: stockKeys.lowCount(),
    queryFn: () => stockApi.getLowStockCount(),
    refetchInterval: 60_000,
  })
}

export function useStockLocations(all = false) {
  return useQuery({
    queryKey: [...stockKeys.locations(), all],
    queryFn: () => stockApi.getLocations(all),
  })
}

export function useCreateStockLocation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: StockLocationRequest) => stockApi.createLocation(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: stockKeys.locations() }),
  })
}

export function useRegisterMovement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: StockMovementRequest) => stockApi.registerMovement(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: stockKeys.all })
    },
  })
}

export function useStockMovements(itemId?: number, locationId?: number, page = 0) {
  return useQuery({
    queryKey: stockKeys.movements(itemId, locationId),
    queryFn: () => stockApi.getMovements(itemId, locationId, page),
  })
}

// ==================== QUOTES ====================

export function useQuotes(filters?: QuoteFilters) {
  return useQuery({
    queryKey: quoteKeys.list(filters),
    queryFn: () => quoteApi.getAll(filters),
  })
}

export function useQuote(id: number) {
  return useQuery({
    queryKey: quoteKeys.detail(id),
    queryFn: () => quoteApi.getById(id),
    enabled: !!id,
  })
}

export function useQuotesByOpportunity(opportunityId: number) {
  return useQuery({
    queryKey: quoteKeys.byOpportunity(opportunityId),
    queryFn: () => quoteApi.getByOpportunity(opportunityId),
    enabled: !!opportunityId,
  })
}

export function useCreateQuote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: QuoteRequest) => quoteApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}

export function useUpdateQuote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: QuoteRequest }) =>
      quoteApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: quoteKeys.detail(id) })
      qc.invalidateQueries({ queryKey: quoteKeys.all })
    },
  })
}

export function useUpdateQuoteStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: QuoteStatus }) =>
      quoteApi.updateStatus(id, status),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: quoteKeys.detail(id) })
      qc.invalidateQueries({ queryKey: quoteKeys.all })
      qc.invalidateQueries({ queryKey: stockKeys.all })
    },
  })
}

export function useDeleteQuote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => quoteApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}
