import type { UserBasicDTO } from "./user"
import type { CompanyBasicDTO } from "./company"
import type { ContactBasicDTO } from "./contact"
import type { OpportunityBasicDTO } from "./opportunity"

/** Coincide con backend TaskStatus enum */
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"

/** Coincide con backend Priority enum */
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

/** Payload crear/actualizar (TaskRequestDTO). assignedToId obligatorio en backend. */
export interface TaskRequest {
  title: string
  description?: string
  dueDate?: string
  status?: TaskStatus
  priority?: TaskPriority
  assignedToId: number
  contactId?: number
  companyId?: number
  opportunityId?: number
}

/** Respuesta API (TaskResponseDTO) */
export interface TaskResponse {
  id: number
  title: string
  description?: string
  dueDate?: string
  status: TaskStatus
  priority?: TaskPriority
  completedAt?: string
  isOverdue?: boolean
  relatedEntityType?: string
  relatedEntityId?: number
  contact?: ContactBasicDTO
  company?: CompanyBasicDTO
  opportunity?: OpportunityBasicDTO
  assignedTo?: UserBasicDTO
  createdBy?: UserBasicDTO
  createdAt: string
  updatedAt: string
}

/** Alias para compatibilidad */
export type Task = TaskResponse
export type TaskCreateInput = TaskRequest
export type TaskUpdateInput = Partial<TaskRequest>
