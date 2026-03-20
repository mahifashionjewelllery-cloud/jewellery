import { Buffer } from 'node:buffer'
import { getServiceSupabaseClient } from '@/lib/supabase/clients'
import { Product } from '@/types'
import { ProductListCursor, ProductListParams, ProductListResult } from '../types'

const DEFAULT_LIMIT = 24
const MAX_LIMIT = 100

const clampLimit = (limit?: number) =>
  Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT)

export const encodeCursor = (cursor: ProductListCursor | null) =>
  cursor ? Buffer.from(JSON.stringify(cursor)).toString('base64url') : null

export const decodeCursor = (raw: string | null): ProductListCursor | null => {
  if (!raw) return null
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

export async function listProducts(params: ProductListParams): Promise<ProductListResult> {
  const supabase = getServiceSupabaseClient()
  const limit = clampLimit(params.limit)
  const fetchLimit = limit + 1 // grab one extra to know if there's another page

  const columns = `
    id,
    name,
    description,
    metal_type,
    purity,
    weight,
    making_charge_type,
    making_charge_value,
    stock,
    is_featured,
    collection_id,
    created_at,
    product_images (
      image_url,
      created_at
    )
  `

  let query = supabase
    .from('products')
    .select(columns)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .order('created_at', { ascending: true, foreignTable: 'product_images' })
    .limit(fetchLimit)

  if (params.metal && params.metal !== 'all') {
    query = query.eq('metal_type', params.metal)
  }

  if (params.purities && params.purities.length > 0) {
    query = query.in('purity', params.purities)
  }

  if (params.collectionId) {
    query = query.eq('collection_id', params.collectionId)
  }

  if (params.featured) {
    query = query.eq('is_featured', true)
  }

  if (params.search && params.search.trim().length > 0) {
    const search = params.search.trim()
    query = query.textSearch('search_vector', search, {
      type: 'websearch',
      config: 'simple',
    })
  }

  if (params.cursor) {
    const { created_at, id } = params.cursor
    query = query.or(
      `created_at.lt.${created_at},and(created_at.eq.${created_at},id.lt.${id})`
    )
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to list products: ${error.message}`)
  }

  const page = (data ?? []) as (Product & { product_images?: { image_url: string }[] })[]

  const items = page.slice(0, limit).map((product) => ({
    ...product,
    images: product.product_images?.map((img) => img.image_url) ?? [],
  }))

  const hasNext = page.length > limit
  const nextCursor = hasNext
    ? {
        created_at: page[limit - 1].created_at,
        id: page[limit - 1].id,
      }
    : null

  return {
    items,
    nextCursor,
  }
}
