/** Respuesta paginada (Spring Page<T>) */
export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
}

// Alias para compatibilidad con especificación PageResponse
export type PageResponse<T> = PaginatedResponse<T>

export interface ApiResponse<T> {
  data: T
  message?: string
}

/** Formato de error del backend (ErrorResponse) */
export interface ErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
}

/** Alias para uso en catch / UI */
export type ApiError = ErrorResponse
