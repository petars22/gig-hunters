import { useState } from 'react'
import {
  matchPath,
  Outlet,
  useLocation,
  Navigate,
} from 'react-router-dom'

import Header from '@/components/header/Header'
import Sidebar from '@/components/sidebar/Sidebar'
import { mainRoutes, ROLE_HOME } from '@/router/routes'
import { useAuthStore } from '@/stores/authStore'

export default function MainLayout() {
  const location = useLocation()

  const accessToken = useAuthStore(state => state.accessToken)
  const role = useAuthStore(state => state.role)
  const isAuthenticated = accessToken !== null

  const currentRoute = mainRoutes.find(route =>
    matchPath({ path: route.path, end: true }, location.pathname)
  )

  const shouldShowSidebar = currentRoute?.layout?.showSidebar ?? false

  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  // Role-based access: if user lands on a route not allowed for their role,
  // bounce them to their own dashboard.
  if (
    currentRoute?.allowedRoles &&
    role &&
    !currentRoute.allowedRoles.includes(role)
  ) {
    return <Navigate to={ROLE_HOME[role]} replace />
  }

  return (
    <div className="flex min-h-screen">
      {shouldShowSidebar && sidebarVisible && (
        <Sidebar
          navItems={currentRoute?.layout?.sidebar ?? []}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(c => !c)}
          onClose={() => setSidebarVisible(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header search={currentRoute?.layout?.showSearch ?? false} />

        {shouldShowSidebar && !sidebarVisible && (
          <button
            onClick={() => setSidebarVisible(true)}
            title="Show sidebar"
            className="fixed left-3 bottom-3 z-50 px-3 py-2 rounded-lg bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition"
          >
            ☰ Menu
          </button>
        )}

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}