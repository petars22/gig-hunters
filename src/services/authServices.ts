import { api } from '@/api/axios'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  role: 'hunter' | 'provider'
  // Hunter-only
  headline?: string
  skills?: string
  subcategoryIds?: string[]
  // Provider-only
  companyName?: string
  website?: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  role: 'Admin' | 'Hunter' | 'Provider'
  username: string
}

// Backward-compatible alias used elsewhere
export type LoginResponse = TokenResponse

export const authService = {
  login(data: LoginPayload) {
    return api.post<TokenResponse>('/public/authentication/login', data)
  },

  adminLogin(data: LoginPayload) {
    return api.post<TokenResponse>('/public/authentication/admin/login', data)
  },

  register(data: RegisterPayload) {
    return api.post<TokenResponse>('/public/authentication/register', data)
  },

  // Exchange a refresh token for a fresh access/refresh pair (GET, token in URL).
  refresh(refreshToken: string) {
    return api.get<TokenResponse>(
      `/public/authentication/refresh-token/${encodeURIComponent(refreshToken)}`,
    )
  },

  // Backward-compatible aliases (kept until callers are migrated)
  customerLogin(data: LoginPayload) {
    return this.login(data)
  },
  customerRegister(data: RegisterPayload) {
    return this.register(data)
  },
}