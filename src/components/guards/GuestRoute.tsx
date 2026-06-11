import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

import { useAuthStore } from '@/stores/authStore'
import { ROLE_HOME } from '@/router/routes'

interface GuestRouteProps {
  children: ReactNode
}

// Wraps auth pages (login / register). If the user already has a session,
// send them to their role dashboard instead of showing the sign-in form.
export default function GuestRoute({ children }: GuestRouteProps) {
  const location = useLocation()
  const accessToken = useAuthStore(state => state.accessToken)
  const role = useAuthStore(state => state.role)

  if (accessToken) {
    const fromState = location.state as { from?: { pathname?: string } } | null
    const target = fromState?.from?.pathname ?? (role ? ROLE_HOME[role] : '/')
    return <Navigate to={target} replace />
  }

  return <>{children}</>
}
