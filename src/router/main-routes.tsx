import { lazy } from 'react'
import Home from '@/pages/home/Home'

const Games = lazy(
    () => import ('@/pages/games/Games')
)

export const mainRoutes = [
  {
    path: '/',
    component: Home,
    lazy: false,
    layout: {
      showSearch: false,
    },
  },
  {
    path: '/games',
    component: Games,
    layout: {
      showSearch: true,
    },
    lazy: true
  }
]