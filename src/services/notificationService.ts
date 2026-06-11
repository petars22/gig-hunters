import { api } from '@/api/axios'

export const NotificationType = {
  GigApplicationReceived: 'GigApplicationReceived',
  GigApplicationUnderReview: 'GigApplicationUnderReview',
  GigApplicationRejected: 'GigApplicationRejected',
  GigApplicationHired: 'GigApplicationHired',
  GigMeetingScheduled: 'GigMeetingScheduled',
} as const

export type NotificationType =
  typeof NotificationType[keyof typeof NotificationType]

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  message: string
  actionUrl: string | null
  actorId: string | null
  actorUsername: string | null
  gigId: string | null
  gigApplicationId: string | null
  isRead: boolean
  readAt: string | null
  createdAt: string
}

export const notificationService = {
  async getMine(take = 20): Promise<AppNotification[]> {
    const { data } = await api.get<AppNotification[]>('/api/notifications', {
      params: { take },
    })
    return data
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<{ count: number }>(
      '/api/notifications/unread-count'
    )
    return data.count
  },

  async markRead(id: string): Promise<AppNotification> {
    const { data } = await api.post<AppNotification>(
      `/api/notifications/${id}/read`
    )
    return data
  },

  async markAllRead(): Promise<number> {
    const { data } = await api.post<{ updated: number }>(
      '/api/notifications/read-all'
    )
    return data.updated
  },
}
