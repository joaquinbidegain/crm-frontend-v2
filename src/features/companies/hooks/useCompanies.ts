import { useQuery } from "@tanstack/react-query"
import { companiesApi } from "../api/companiesApi"

export function useCompanies(params?: { page?: number; size?: number; search?: string }) {
  return useQuery({
    queryKey: ["companies", params],
    queryFn: () => companiesApi.list(params),
  })
}
