const REFRESH_TOKEN_KEY = 'refreshToken'

// The refresh token is the only credential persisted to localStorage.
// The access token lives in memory (Zustand) and is never written to disk.
export const refreshTokenStorage = {
  get(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },
  set(token: string) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
  },
  clear() {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}
