import { create } from 'zustand'
import { createClient } from '@/lib/supabase'
import { Collection } from '@/types'

interface CollectionsState {
    collections: Collection[]
    loading: boolean
    error: string | null
    fetchCollections: () => Promise<void>
    subscribeToCollections: () => () => void
}

export const useCollectionsStore = create<CollectionsState>((set, get) => ({
    collections: [],
    loading: false,
    error: null,

    fetchCollections: async () => {
        set({ loading: true })
        try {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('collections')
                .select('*')
                .eq('is_active', true)
                .order('display_order', { ascending: true })

            if (error) throw error

            set({ collections: data || [], error: null })
        } catch (err: any) {
            console.error('Error fetching collections:', err)
            set({ error: err.message })
        } finally {
            set({ loading: false })
        }
    },

    subscribeToCollections: () => {
        const supabase = createClient()
        const channel = supabase
            .channel('public:collections')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'collections'
                },
                (payload) => {
                    const current = get().collections
                    if (payload.eventType === 'DELETE') {
                        const deletedId = (payload.old as any)?.id
                        if (deletedId) {
                            set({ collections: current.filter((c) => c.id !== deletedId) })
                        }
                        return
                    }

                    const updated = payload.new as Collection
                    if (!updated) return
                    if (!updated.is_active) {
                        set({ collections: current.filter((c) => c.id !== updated.id) })
                        return
                    }

                    const idx = current.findIndex((c) => c.id === updated.id)
                    if (idx >= 0) {
                        const next = [...current]
                        next[idx] = updated
                        set({ collections: next.sort((a, b) => a.display_order - b.display_order) })
                    } else {
                        set({ collections: [...current, updated].sort((a, b) => a.display_order - b.display_order) })
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }
}))
