/** Coincide con backend Role enum */
export enum Role {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  SALES_REP = "SALES_REP",
  VIEWER = "VIEWER",
}

/** Respuesta de usuario (UserResponseDTO) */
export interface UserResponse {
  id: number
  fullName: string
  email: string
  role: Role
  active: boolean
  createdAt: string
  updatedAt: string
}

/** DTO simplificado para relaciones (UserBasicDTO) */
export interface UserBasicDTO {
  id: number
  fullName: string
  email: string
}

/** Payload para crear/actualizar usuario (UserDTO) */
export interface UserRequest {
  fullName?: string
  email?: string
  role?: Role
  active?: boolean
  password?: string
}

/** Alias para compatibilidad: usuario en listados y auth */
export type User = UserResponse
