import { useQuery } from "@tanstack/react-query"
import { contactsApi } from "../api/contactsApi"

export function useContacts(params?: {
  page?: number
  size?: number
  search?: string
  companyId?: number
}) {
  return useQuery({
    queryKey: ["contacts", params],
    queryFn: () => contactsApi.list(params),
  })
}
