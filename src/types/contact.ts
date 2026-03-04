/** Payload crear/actualizar (ContactRequestDTO) */
export interface ContactRequest {
  firstName: string
  lastName: string
  email: string
  phone?: string
  position?: string
  companyId?: number
  customFields?: Record<string, unknown>
}

/** Respuesta API (ContactResponseDTO) */
export interface ContactResponse {
  id: number
  firstName: string
  lastName: string
  fullName: string
  email: string
  phone?: string
  position?: string
  companyId?: number
  companyName?: string
  customFields?: Record<string, unknown>
  createdById?: number
  createdByName?: string
  createdAt: string
  updatedAt: string
}

/** DTO simplificado para relaciones (ContactBasicDTO) */
export interface ContactBasicDTO {
  id: number
  firstName: string
  lastName: string
  fullName: string
  email: string
}

/** Alias para compatibilidad */
export type Contact = ContactResponse
export type ContactCreateInput = ContactRequest
export type ContactUpdateInput = Partial<ContactRequest>
