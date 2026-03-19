import { useMutation, useQuery } from "@tanstack/react-query"
import { publishApi } from "../api/publishApi"
import type { PublicationRequest } from "../api/publishApi"

export function usePublish() {
  return useMutation({
    mutationFn: (req: PublicationRequest) => publishApi.publish(req),
  })
}

export function usePublicationInsights(mediaId: string | undefined, channel: string | undefined) {
  return useQuery({
    queryKey: ["insights", mediaId, channel],
    queryFn: () => publishApi.getInsights(mediaId!, channel!),
    enabled: !!mediaId && !!channel,
    staleTime: 5 * 60 * 1000, // 5 min — las métricas no cambian tan seguido
  })
}
