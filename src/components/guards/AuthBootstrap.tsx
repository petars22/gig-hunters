import { useEffect, useState, type ReactNode } from 'react'

import { silentRefresh } from '@/api/axios'
import { useAuthStore } from '@/stores/authStore'
import { refreshTokenStorage } from '@/utils/refreshTokenStorage'
import LoadingScreen from '@/components/ui/LoadingScreen'

interface AuthBootstrapProps {
  children: ReactNode
}

// On first load the access token (memory) is empty. If a refresh token exists
// in storage we try to silently restore the session before rendering routes,
// so guards don't bounce an authenticated user to the login page.
export default function AuthBootstrap({ children }: AuthBootstrapProps) {
  const bootstrapped = useAuthStore(state => state.bootstrapped)
  const accessToken = useAuthStore(state => state.accessToken)
  const setBootstrapped = useAuthStore(state => state.setBootstrapped)
  const [ready, setReady] = useState(bootstrapped)

  useEffect(() => {
    console.log('AuthBootstrap access token:', accessToken)
  }, [accessToken])

  useEffect(() => {
    if (bootstrapped) {
      setReady(true)
      return
    }

    const refreshToken = refreshTokenStorage.get()
    if (!refreshToken) {
      setBootstrapped(true)
      setReady(true)
      return
    }

    silentRefresh()
      .catch(() => {
        // Refresh failed — token invalid/expired. Stay logged out.
      })
      .finally(() => {
        setBootstrapped(true)
        setReady(true)
      })
  }, [bootstrapped, setBootstrapped])

  if (!ready) {
    return <LoadingScreen />
  }

  return <>{children}</>
}
