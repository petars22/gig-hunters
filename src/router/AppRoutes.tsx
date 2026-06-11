import { Routes, Route } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'
import PublicLayout from '@/layouts/PublicLayout'
import LazyRoute from '@/components/lazy-route/LazyRoute'
import GuestRoute from '@/components/guards/GuestRoute'

import { authRoutes, mainRoutes, publicRoutes, type AppRoute } from './routes'
import NotFound from '@/pages/not-found/NotFound'

function renderRouteElement(route: AppRoute) {
  const Component = route.component
  return route.lazy ? (
    <LazyRoute>
      <Component />
    </LazyRoute>
  ) : (
    <Component />
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        {publicRoutes.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={renderRouteElement(route)}
          />
        ))}
      </Route>

      {authRoutes.map(route => (
        <Route
          key={route.path}
          path={route.path}
          element={<GuestRoute>{renderRouteElement(route)}</GuestRoute>}
        />
      ))}

      <Route element={<MainLayout />}>
        {mainRoutes.map(route => (
          <Route
            key={route.path}
            path={route.path}
            element={renderRouteElement(route)}
          />
        ))}
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}