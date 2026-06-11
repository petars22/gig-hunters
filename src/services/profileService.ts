import { api } from '@/api/axios'
import type { UserRole } from '@/stores/authStore'

export interface ProfileSubcategory {
  id: string
  name: string
  slug: string
  categoryId: string
  categoryName: string
}

export interface HunterProfileDetails {
  id: string
  headline: string
  skills: string
  createdAt: string
  subcategories: ProfileSubcategory[]
}

export interface ProviderProfileDetails {
  id: string
  companyName: string
  website: string | null
  createdAt: string
}

export interface MyProfile {
  id: string
  username: string
  email: string
  role: UserRole
  createdAt: string
  hunterProfile: HunterProfileDetails | null
  providerProfile: ProviderProfileDetails | null
}

export type PublicProfile = MyProfile

export const profileService = {
  getMe() {
    return api.get<MyProfile>('/api/profile/me')
  },
  getPublic(userId: string) {
    return api.get<PublicProfile>(`/api/profile/${userId}`)
  },
}