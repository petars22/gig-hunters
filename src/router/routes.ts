import { lazy, type ComponentType } from 'react'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faChartLine,
  faBoxesStacked,
  faReceipt,
  faUsers,
  faGear,
  faMagnifyingGlass,
  faPaperPlane,
  faUser,
  faBriefcase,
  faInbox,
  faBuilding,
} from '@fortawesome/free-solid-svg-icons'

// Eager — these are the first pages users see, no point splitting them.
import Home from '@/pages/home/Home'
import Login from '@/pages/auth/login/Login'
import Register from '@/pages/auth/register/Register'

// Lazy — dashboards are loaded only when the matching role visits them.
const Admin = lazy(() => import('@/pages/admin/Admin'))
const HunterDashboard = lazy(() => import('@/pages/hunter/HunterDashboard'))
const HunterGigs = lazy(() => import('@/pages/hunter/HunterGigs'))
const HunterGigDetail = lazy(() => import('@/pages/hunter/HunterGigDetail'))
const HunterApplications = lazy(() => import('@/pages/hunter/HunterApplications'))
const HunterApplicationDetail = lazy(() => import('@/pages/hunter/HunterApplicationDetail'))
const Profile = lazy(() => import('@/pages/profile/Profile'))
const PublicProfile = lazy(() => import('@/pages/profile/PublicProfile'))
const ProviderDashboard = lazy(() => import('@/pages/provider/ProviderDashboard'))
const ProviderGigs = lazy(() => import('@/pages/provider/ProviderGigs'))
const ProviderGigDetail = lazy(() => import('@/pages/provider/ProviderGigDetail'))
const ProviderProposals = lazy(() => import('@/pages/provider/ProviderProposals'))

export type UserRole = 'Admin' | 'Hunter' | 'Provider'

export interface SidebarItem {
  label: string
  to: string
  icon: IconDefinition
}

export interface RouteLayout {
  showSearch?: boolean
  showSidebar?: boolean
  sidebar?: SidebarItem[]
}

export interface AppRoute {
  path: string
  component: ComponentType
  lazy?: boolean
  allowedRoles?: UserRole[]
  layout?: RouteLayout
}

export const ROLE_HOME: Record<UserRole, string> = {
  Admin: '/admin',
  Hunter: '/hunter',
  Provider: '/provider',
}


export const publicRoutes: AppRoute[] = [
  {
    path: '/',
    component: Home,
    lazy: false,
  },
]

export const authRoutes: AppRoute[] = [
  {
    path: '/authentication',
    component: Login,
    lazy: false,
  },
  {
    path: '/register',
    component: Register,
    lazy: false,
  },
]

const adminSidebar: SidebarItem[] = [
  { label: 'Dashboard', to: '/admin', icon: faChartLine },
  { label: 'Products', to: '/admin/products', icon: faBoxesStacked },
  { label: 'Orders', to: '/admin/orders', icon: faReceipt },
  { label: 'Customers', to: '/admin/customers', icon: faUsers },
  { label: 'Settings', to: '/admin/settings', icon: faGear },
]

export const adminRoutes: AppRoute[] = [
  {
    path: '/admin',
    component: Admin,
    lazy: true,
    allowedRoles: ['Admin'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: adminSidebar,
    },
  },
]

const hunterSidebar: SidebarItem[] = [
  { label: 'Dashboard', to: '/hunter', icon: faChartLine },
  { label: 'Browse gigs', to: '/hunter/gigs', icon: faMagnifyingGlass },
  { label: 'My applications', to: '/hunter/applications', icon: faPaperPlane },
  { label: 'Profile', to: '/hunter/profile', icon: faUser },
]

export const hunterRoutes: AppRoute[] = [
  {
    path: '/hunter',
    component: HunterDashboard,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: true,
      showSidebar: true,
      sidebar: hunterSidebar,
    },
  },
  {
    path: '/hunter/gigs',
    component: HunterGigs,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: true,
      showSidebar: true,
      sidebar: hunterSidebar,
    },
  },
  {
    path: '/hunter/gigs/:gigId',
    component: HunterGigDetail,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: false,
      showSidebar: false,
    },
  },
  {
    path: '/hunter/applications',
    component: HunterApplications,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: true,
      showSidebar: true,
      sidebar: hunterSidebar,
    },
  },
  {
    path: '/hunter/applications/:applicationId',
    component: HunterApplicationDetail,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: false,
      showSidebar: false,
    },
  },
  {
    path: '/hunter/profile',
    component: Profile,
    lazy: true,
    allowedRoles: ['Hunter'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: hunterSidebar,
    },
  },
]

const providerSidebar: SidebarItem[] = [
  { label: 'Dashboard', to: '/provider', icon: faChartLine },
  { label: 'My gigs', to: '/provider/gigs', icon: faBriefcase },
  { label: 'Proposals received', to: '/provider/proposals', icon: faInbox },
  { label: 'Company profile', to: '/provider/profile', icon: faBuilding },
]

export const providerRoutes: AppRoute[] = [
  {
    path: '/provider',
    component: ProviderDashboard,
    lazy: true,
    allowedRoles: ['Provider'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: providerSidebar,
    },
  },
  {
    path: '/provider/gigs',
    component: ProviderGigs,
    lazy: true,
    allowedRoles: ['Provider'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: providerSidebar,
    },
  },
  {
    path: '/provider/gigs/:gigId',
    component: ProviderGigDetail,
    lazy: true,
    allowedRoles: ['Provider'],
    layout: {
      showSearch: false,
      showSidebar: false,
    },
  },
  {
    path: '/provider/proposals',
    component: ProviderProposals,
    lazy: true,
    allowedRoles: ['Provider'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: providerSidebar,
    },
  },
  {
    path: '/provider/profile',
    component: Profile,
    lazy: true,
    allowedRoles: ['Provider'],
    layout: {
      showSearch: false,
      showSidebar: true,
      sidebar: providerSidebar,
    },
  },
]

// Routes available to any authenticated role.
const sharedRoutes: AppRoute[] = [
  {
    path: '/profiles/:userId',
    component: PublicProfile,
    lazy: true,
    allowedRoles: ['Admin', 'Hunter', 'Provider'],
    layout: {
      showSearch: false,
      showSidebar: false,
    },
  },
]

export const mainRoutes: AppRoute[] = [
  ...adminRoutes,
  ...hunterRoutes,
  ...providerRoutes,
  ...sharedRoutes,
]
