import { create } from 'zustand'

import { refreshTokenStorage } from '@/utils/refreshTokenStorage'

export type UserRole = 'Admin' | 'Hunter' | 'Provider'

interface DecodedUser {
  [key: string]: unknown
}

interface SessionTokens {
  accessToken: string
  refreshToken: string
  role: UserRole
  username?: string
}

interface AuthState {
  // In-memory only — never persisted.
  accessToken: string | null
  role: UserRole | null
  username: string | null
  user: DecodedUser | null

  // Becomes true once the startup silent-refresh attempt has finished.
  bootstrapped: boolean

  isAuthenticated: () => boolean
  setSession: (tokens: SessionTokens) => void
  setBootstrapped: (value: boolean) => void
  clear: () => void
}

function decodeJwtPayload(token: string): DecodedUser | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(char => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    return JSON.parse(json) as DecodedUser
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  role: null,
  username: null,
  user: null,
  bootstrapped: false,

  isAuthenticated: () => get().accessToken !== null,

  setSession: ({ accessToken, refreshToken, role, username }) => {
    // Refresh token persists to localStorage; access token stays in memory.
    refreshTokenStorage.set(refreshToken)
    set({
      accessToken,
      role,
      username: username ?? null,
      user: decodeJwtPayload(accessToken),
    })
  },

  setBootstrapped: value => set({ bootstrapped: value }),

  clear: () => {
    refreshTokenStorage.clear()
    set({ accessToken: null, role: null, username: null, user: null })
  },
}))

// Non-React access helpers (used by the axios interceptor).
export const authStore = {
  getAccessToken: () => useAuthStore.getState().accessToken,
  getRole: () => useAuthStore.getState().role,
  setSession: (tokens: SessionTokens) => useAuthStore.getState().setSession(tokens),
  clear: () => useAuthStore.getState().clear(),
}
