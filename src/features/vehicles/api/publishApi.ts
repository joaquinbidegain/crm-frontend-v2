import axios from "axios"
import type { Channel } from "@/features/integrations/whatsapp/types"

const social = axios.create({ baseURL: "/wa/api/v1" })

export interface PublicationRequest {
  channels: Channel[]
  imageUrl: string
  title: string
  description?: string
  price?: number
  vehicleId?: number
  make?: string
  model?: string
  version?: string
  year?: number
  condition?: string
  color?: string
  mileage?: number
  locationName?: string
}

export interface ChannelResult {
  channel: Channel
  success: boolean
  postId?: string
  postUrl?: string
  error?: string
}

export interface PublicationResponse {
  results: ChannelResult[]
}

export interface InsightsResponse {
  mediaId: string
  channel: string
  metrics: Record<string, number>
}

export const publishApi = {
  publish: async (req: PublicationRequest): Promise<PublicationResponse> => {
    const { data } = await social.post<PublicationResponse>("/publish", req)
    return data
  },

  deletePost: async (postId: string, channel: string): Promise<void> => {
    await social.delete(`/publish/${postId}?channel=${channel}`)
  },

  getInsights: async (mediaId: string, channel: string): Promise<InsightsResponse> => {
    const { data } = await social.get<InsightsResponse>(`/publish/insights/${mediaId}?channel=${channel}`)
    return data
  },
}
