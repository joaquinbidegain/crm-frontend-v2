export type FinancierType = 'BANK' | 'IN_HOUSE'

export type FinancingStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'CONDITIONALLY_APPROVED'
  | 'REJECTED'
  | 'CANCELLED'

export interface FinancierResponse {
  id: number
  name: string
  type: FinancierType
  contactEmail: string | null
  notes: string | null
  active: boolean
  createdAt: string
}

export interface FinancierRequest {
  name: string
  type: FinancierType
  contactEmail?: string
  notes?: string
  active?: boolean
}

export interface FinancingRequestResponse {
  id: number
  vehicle: { id: number; make: string; model: string; year: number | null; version: string | null }
  contact: { id: number; firstName: string; lastName: string; email: string | null }
  financier: { id: number; name: string; type: string }
  assignedTo: { id: number; fullName: string } | null
  requestedAmount: number
  downPayment: number | null
  termMonths: number | null
  notes: string | null
  status: FinancingStatus
  submittedAt: string | null
  resolvedAt: string | null
  approvedAmount: number | null
  interestRate: number | null
  monthlyPayment: number | null
  financierNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface FinancingCreateRequest {
  vehicleId: number
  contactId: number
  financierId: number
  assignedToId?: number
  requestedAmount: number
  downPayment?: number
  termMonths?: number
  notes?: string
}

export interface FinancingUpdateStatusRequest {
  status: FinancingStatus
  approvedAmount?: number
  interestRate?: number
  monthlyPayment?: number
  financierNotes?: string
}
