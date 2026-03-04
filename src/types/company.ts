/** Payload crear/actualizar (CompanyDTO) */
export interface CompanyRequest {
  name: string
  industry?: string
  size?: string
  address?: string
  phone?: string
  website?: string
  customFields?: Record<string, unknown>
}

/** Respuesta API (CompanyResponseDTO) */
export interface CompanyResponse {
  id: number
  name: string
  industry?: string
  size?: string
  address?: string
  phone?: string
  website?: string
  customFields?: Record<string, unknown>
  createdById?: number
  createdByName?: string
  createdAt: string
  updatedAt: string
}

/** DTO simplificado para relaciones (CompanyBasicDTO) */
export interface CompanyBasicDTO {
  id: number
  name: string
  industry?: string
}

/** Alias para compatibilidad */
export type Company = CompanyResponse
export type CompanyCreateInput = CompanyRequest
export type CompanyUpdateInput = Partial<CompanyRequest>
