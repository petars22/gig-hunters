import { Outlet, useLocation } from 'react-router-dom'
import Header from '@/components/header/Header'

import { mainRoutes } from '@/router/main-routes'

export default function MainLayout() {

  const location = useLocation();

  const currentRoute = mainRoutes.find(
    route => route.path === location.pathname
  )

  return (
    <>
      <Header
        search={
          currentRoute?.layout?.showSearch
        }
      />
      <main>
        <Outlet />
      </main>
    </>
  )
}