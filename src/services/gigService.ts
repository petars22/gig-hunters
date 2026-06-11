import { api } from '@/api/axios'

export const GigStatus = {
  Open: 'Open',
  Assigned: 'Assigned',
  InProgress: 'InProgress',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
} as const

export type GigStatus = typeof GigStatus[keyof typeof GigStatus]

export const GigApplicationStatus = {
  Pending: 'Pending',
  UnderReview: 'UnderReview',
  Accepted: 'Accepted',
  Rejected: 'Rejected',
  Withdrawn: 'Withdrawn',
} as const

export type GigApplicationStatus =
  typeof GigApplicationStatus[keyof typeof GigApplicationStatus]

export const GigMeetingStatus = {
  Pending: 'Pending',
  Accepted: 'Accepted',
  Declined: 'Declined',
  Cancelled: 'Cancelled',
} as const

export type GigMeetingStatus = typeof GigMeetingStatus[keyof typeof GigMeetingStatus]

export interface Gig {
  id: string
  title: string
  description: string
  location: string
  hourlyRate: number | null
  isRateNegotiable: boolean
  deadline: string | null
  createdAt: string
  subcategoryId: string
  subcategoryName: string
  categoryName: string
  status: GigStatus
  hiredHunterId: string | null
  provider: GigProvider | null
}

export interface GigProvider {
  id: string
  username: string
  email: string
  companyName: string | null
  website: string | null
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
}

export interface GigQuery {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: 'rate' | 'deadline' | 'title' | 'createdAt'
  sortDescending?: boolean
  categorySlug?: string
  categoryName?: string
  subcategoryId?: string
  status?: GigStatus
  minHourlyRate?: number
  maxHourlyRate?: number
}

export interface CreateGigPayload {
  title: string
  description: string
  location: string
  hourlyRate: number | null
  isRateNegotiable: boolean
  deadline: string | null // ISO string
  subcategoryId: string
}

export function formatGigRate(
  gig: Pick<Gig, 'hourlyRate' | 'isRateNegotiable'>,
): string {
  if (gig.isRateNegotiable || gig.hourlyRate == null) return 'Negotiable'
  return `${new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(gig.hourlyRate)}/hr`
}

export interface GigMeeting {
  id: string
  gigApplicationId: string
  gigId: string
  scheduledAt: string
  message: string | null
  status: GigMeetingStatus
  createdAt: string
}

export interface ScheduleMeetingPayload {
  scheduledAt: string
  message?: string | null
}

export interface MyGigApplication {
  id: string
  message: string
  cvFileName: string | null
  cvStoredPath: string | null
  status: GigApplicationStatus
  createdAt: string
  gig: Gig
  meetings: GigMeeting[]
}

export interface ApplicationHunter {
  id: string
  username: string
  email: string
}

export interface ReceivedGigApplication {
  id: string
  message: string
  cvFileName: string | null
  cvStoredPath: string | null
  status: GigApplicationStatus
  createdAt: string
  gig: Gig
  hunter: ApplicationHunter
  meetings: GigMeeting[]
}

function buildGigParams(query: GigQuery): Record<string, string> {
  const params: Record<string, string> = {}
  if (query.page != null) params.page = String(query.page)
  if (query.pageSize != null) params.pageSize = String(query.pageSize)
  if (query.search) params.search = query.search
  if (query.sortBy) params.sortBy = query.sortBy
  if (query.sortDescending != null)
    params.sortDescending = String(query.sortDescending)
  if (query.categorySlug) params.categorySlug = query.categorySlug
  if (query.categoryName) params.categoryName = query.categoryName
  if (query.subcategoryId) params.subcategoryId = query.subcategoryId
  if (query.status) params.status = query.status
  if (query.minHourlyRate != null)
    params.minHourlyRate = String(query.minHourlyRate)
  if (query.maxHourlyRate != null)
    params.maxHourlyRate = String(query.maxHourlyRate)
  return params
}

export const gigService = {
  getAll(query: GigQuery = {}) {
    return api.get<PagedResult<Gig>>('/api/gigs', { params: buildGigParams(query) })
  },
  getById(gigId: string) {
    return api.get<Gig>(`/api/gigs/${gigId}`)
  },
  getMine(query: GigQuery = {}) {
    return api.get<PagedResult<Gig>>('/api/gigs/mine', {
      params: buildGigParams(query),
    })
  },
  getMyApplications() {
    return api.get<MyGigApplication[]>('/api/gigs/applications/mine')
  },
  getMyApplication(applicationId: string) {
    return api.get<MyGigApplication>(`/api/gigs/applications/${applicationId}`)
  },
  getReceivedApplications() {
    return api.get<ReceivedGigApplication[]>('/api/gigs/applications/received')
  },
  getGigApplications(gigId: string) {
    return api.get<ReceivedGigApplication[]>(`/api/gigs/${gigId}/applications`)
  },
  reviewApplication(applicationId: string) {
    return api.post<ReceivedGigApplication>(`/api/gigs/applications/${applicationId}/review`)
  },
  hireApplication(applicationId: string) {
    return api.post<ReceivedGigApplication>(`/api/gigs/applications/${applicationId}/hire`)
  },
  rejectApplication(applicationId: string) {
    return api.post<ReceivedGigApplication>(`/api/gigs/applications/${applicationId}/reject`)
  },
  scheduleMeeting(applicationId: string, payload: ScheduleMeetingPayload) {
    return api.post<ReceivedGigApplication>(`/api/gigs/applications/${applicationId}/meetings`, payload)
  },
  acceptMeeting(applicationId: string, meetingId: string) {
    return api.post<MyGigApplication>(
      `/api/gigs/applications/${applicationId}/meetings/${meetingId}/accept`,
    )
  },
  create(payload: CreateGigPayload) {
    return api.post<Gig>('/api/gigs', payload)
  },
  complete(gigId: string) {
    return api.post<Gig>(`/api/gigs/${gigId}/complete`)
  },
  apply(gigId: string, message: string, cv?: File) {
    const form = new FormData()
    form.append('message', message)
    if (cv) form.append('cv', cv)
    return api.post(`/api/gigs/${gigId}/apply`, form)
  },
}
