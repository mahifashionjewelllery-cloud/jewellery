import { Product } from '@/types'

export type ProductListCursor = {
  created_at: string
  id: string
}

export type ProductListParams = {
  metal?: string
  purities?: string[]
  search?: string
  limit?: number
  cursor?: ProductListCursor | null
  collectionId?: string | null
  featured?: boolean
}

export type ProductListResult = {
  items: Product[]
  nextCursor: ProductListCursor | null
}
