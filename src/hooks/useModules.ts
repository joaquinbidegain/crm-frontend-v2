import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"

interface Modules {
  inventory: boolean
  vehicles: boolean
  realEstate: boolean
}

export function useModules() {
  return useQuery<Modules>({
    queryKey: ["modules"],
    queryFn: async () => {
      const { data } = await api.get<Modules>("/modules/active")
      return data
    },
    staleTime: Infinity,
  })
}
