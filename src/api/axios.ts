import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import { message } from 'antd'

import { authStore, type UserRole } from '@/stores/authStore'
import { refreshTokenStorage } from '@/utils/refreshTokenStorage'

interface TokenResponse {
  accessToken: string
  refreshToken: string
  role: UserRole
  username: string
}

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const baseURL = import.meta.env.VITE_API_URL

export const api = axios.create({ baseURL })

// Bare client for the refresh call so it never triggers these interceptors.
const refreshApi = axios.create({ baseURL })

let refreshPromise: Promise<TokenResponse> | null = null

function redirectToAuthentication() {
  if (window.location.pathname !== '/authentication') {
    window.location.href = '/authentication'
  }
}

// Calls GET /public/authentication/refresh-token/{refreshToken}.
// On success: stores the new pair (access token in memory, refresh in storage).
function refreshTokens(): Promise<TokenResponse> {
  const refreshToken = refreshTokenStorage.get()
  if (!refreshToken) {
    return Promise.reject(new Error('Missing refresh token'))
  }

  refreshPromise ??= refreshApi
    .get<TokenResponse>(
      `/public/authentication/refresh-token/${encodeURIComponent(refreshToken)}`,
    )
    .then(response => {
      const tokens = response.data
      authStore.setSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        role: tokens.role,
        username: tokens.username,
      })
      return tokens
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

api.interceptors.request.use(config => {
  const token = authStore.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  async (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status
    const serverMessage = error.response?.data?.message
    const originalRequest = error.config as RetryRequestConfig | undefined

    const isRefreshCall = originalRequest?.url?.includes(
      '/public/authentication/refresh-token',
    )

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshCall &&
      originalRequest.url !== '/public/authentication/login'
    ) {
      originalRequest._retry = true

      try {
        const tokens = await refreshTokens()
        originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        authStore.clear()
        message.error('Your session expired. Please sign in again.')
        redirectToAuthentication()
        return Promise.reject(refreshError)
      }
    }

    if (status === 401 && !isRefreshCall) {
      authStore.clear()
      message.error(serverMessage ?? 'Invalid credentials')
      redirectToAuthentication()
    } else if (status === 403) {
      message.error(serverMessage ?? 'You are not allowed to do that')
    } else if (status && status >= 500) {
      message.error(serverMessage ?? 'Server error, please try again later')
    } else if (error.code === 'ERR_NETWORK') {
      message.error('Network error — check your connection')
    } else if (!isRefreshCall) {
      message.error(serverMessage ?? 'Something went wrong')
    }

    return Promise.reject(error)
  },
)

// Used by the startup bootstrap to restore a session from the stored refresh token.
export function silentRefresh(): Promise<TokenResponse> {
  return refreshTokens()
}
