import { useQuery } from "@tanstack/react-query"
import { opportunitiesApi } from "../api/opportunitiesApi"

export function useOpportunities(params?: { page?: number; size?: number; stage?: string }) {
  return useQuery({
    queryKey: ["opportunities", params],
    queryFn: () => opportunitiesApi.list(params),
  })
}
