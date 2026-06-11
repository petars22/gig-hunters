import { api } from '@/api/axios'

export interface ProductFilterRequest {
  pageSize: number
  currentPage: number
}

export interface ProductImage {
  id: string
  imageUrl: string
}

export interface ProductBrand {
  id: string
  name: string
  logoImageUrl?: string
}

export interface Product {
  id: string
  name: string
  modelNumber?: string
  price?: number
  priceCurrencySymbol?: string
  brand?: ProductBrand
  images?: {
    Main?: ProductImage[]
    [key: string]: ProductImage[] | undefined
  }
}

export interface ProductFilterResponse {
  items: Product[]
  totalCount?: number
}

export const productService = {
  getProducts(body: ProductFilterRequest) {
    return api.post<ProductFilterResponse>('/api/global-products/filter', body)
  },
}
