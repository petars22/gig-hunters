import { api } from '@/api/axios'

export interface Subcategory {
  id: string
  name: string
  slug: string
}

export interface Category {
  id: string
  name: string
  slug: string
  subcategories: Subcategory[]
}

export const categoryService = {
  getAll() {
    return api.get<Category[]>('/public/categories')
  },
}
