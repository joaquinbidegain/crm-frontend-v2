import type { UserResponse } from "./user"

/** Login (LoginDTO) */
export interface LoginRequest {
  email: string
  password: string
}

/** Respuesta del backend al login (AuthResponseDTO) */
export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType?: string
  user: UserResponse
}

/** Registro (RegisterDTO) - sin role, lo asigna el backend */
export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

/** Lo que devuelve authApi.login para uso en app (token = accessToken) */
export interface LoginResponse {
  token: string
  user: AuthUser
}

/** Usuario autenticado = UserResponse del backend */
export type AuthUser = UserResponse
