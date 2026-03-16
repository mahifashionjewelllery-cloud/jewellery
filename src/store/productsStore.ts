import { create } from 'zustand'
import { createClient } from '@/lib/supabase'
import { Product } from '@/types'

interface ProductsState {
    featuredProducts: Product[]
    products: Product[]
    loadingFeatured: boolean
    loadingProducts: boolean
    error: string | null
    nextCursor: string | null
    fetchFeaturedProducts: () => Promise<void>
    fetchProducts: (options: { 
        filter: string, 
        searchQuery: string, 
        purityFilter: string[], 
        limit: number,
        cursor?: string | null
    }) => Promise<string | null> // returns nextCursor
    resetProducts: () => void
    subscribeToProducts: () => () => void
}

export const useProductsStore = create<ProductsState>((set, get) => ({
    featuredProducts: [],
    products: [],
    loadingFeatured: false,
    loadingProducts: false,
    error: null,
    nextCursor: null,

    fetchFeaturedProducts: async () => {
        set({ loadingFeatured: true })
        try {
            const response = await fetch('/api/catalog?featured=true&limit=4', { cache: 'no-store' })
            if (!response.ok) throw new Error('Failed to load featured products')
            const { items } = await response.json()
            set({ featuredProducts: items ?? [], error: null })
        } catch (err: any) {
            console.error('Error fetching featured products:', err)
            set({ error: err.message })
        } finally {
            set({ loadingFeatured: false })
        }
    },

    fetchProducts: async ({ filter, searchQuery, purityFilter, limit, cursor = null }) => {
        try {
            set({ loadingProducts: true })
            const params = new URLSearchParams()
            if (filter && filter !== 'all') params.set('metal', filter)
            if (searchQuery) params.set('q', searchQuery)
            if (purityFilter.length > 0) params.set('purity', purityFilter.join(','))
            params.set('limit', String(limit))
            if (cursor) params.set('cursor', cursor)

            const response = await fetch(`/api/catalog?${params.toString()}`, { cache: 'no-store' })
            if (!response.ok) throw new Error('Failed to load products')

            const { items, nextCursor } = await response.json()

            set(state => ({
                products: cursor ? [...state.products, ...(items || [])] : (items || []),
                nextCursor: nextCursor || null,
                error: null
            }))

            return nextCursor || null
        } catch (error: any) {
            console.error('Error fetching products:', error)
            set({ error: error.message })
            return null
        } finally {
            set({ loadingProducts: false })
        }
    },

    resetProducts: () => set({ products: [], nextCursor: null }),

    subscribeToProducts: () => {
        // Existing realtime updates kept for featured products; catalog listing relies on API pagination
        const supabase = createClient()
        const channel = supabase
            .channel('public:products_multi')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'products',
                    filter: 'is_featured=eq.true'
                },
                () => {
                    get().fetchFeaturedProducts()
                }
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'product_images'
                },
                () => {
                    get().fetchFeaturedProducts()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }
}))
