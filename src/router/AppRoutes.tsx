import { Routes, Route } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'
import LazyRoute from '@/components/lazy-route/LazyRoute'

import { mainRoutes } from './main-routes'

const routes = [
  ...mainRoutes
]

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {routes.map(route => {
          const Component = route.component
          return (
            <Route
              key={route.path}
              path={route.path}
              element={
                route.lazy ? (
                  <LazyRoute>
                    <Component />
                  </LazyRoute>
                ) : (
                  <Component />
                )
              }
            />
          )
        })}
      </Route>
    </Routes>
  )
}