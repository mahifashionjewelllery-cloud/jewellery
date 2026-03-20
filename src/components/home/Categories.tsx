'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useCollectionsStore } from '@/store/collectionsStore'
import { Skeleton } from '@/components/ui/Skeleton'
import Image from 'next/image'
import { getOptimizedImageUrl } from '@/lib/cloudinary-client'

const defaultCategories = [
    {
        id: '1',
        name: 'Gold Jewellery',
        image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=2070&auto=format&fit=crop',
        link: '/shop?metal=gold'
    },
    {
        id: '2',
        name: 'Silver Collection',
        image: 'https://images.unsplash.com/photo-1602751584552-8ba43d5c38f4?q=80&w=2070&auto=format&fit=crop',
        link: '/shop?metal=silver'
    },
    {
        id: '3',
        name: 'Diamond Essence',
        image: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd75?q=80&w=1974&auto=format&fit=crop',
        link: '/shop?metal=diamond'
    },
    {
        id: '4',
        name: 'Wedding Collection',
        image: 'https://images.unsplash.com/photo-1515562141207-7a88fb0537bf?q=80&w=2070&auto=format&fit=crop',
        link: '/collections/wedding'
    }
]

export function Categories() {
    const { collections, fetchCollections, subscribeToCollections, loading } = useCollectionsStore()

    useEffect(() => {
        fetchCollections()
        const unsubscribe = subscribeToCollections()
        return () => unsubscribe()
    }, [fetchCollections, subscribeToCollections])

    // Determine which categories to display
    const displayCategories = collections.length > 0 
        ? collections.map(c => ({
            id: c.id,
            name: c.name,
            image: c.image_url,
            link: c.link
        }))
        : (loading ? [] : defaultCategories)

    // Skeleton loading state
    if (loading && collections.length === 0) {
        return (
            <section className="py-20 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <Skeleton className="h-10 w-64 mx-auto mb-4" />
                        <Skeleton className="h-1 w-24 mx-auto" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-[450px] w-full rounded-sm" />
                        ))}
                    </div>
                </div>
            </section>
        )
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    }

    return (
        <section className="py-20 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="font-serif text-4xl text-foreground mb-4">Curated Categories</h2>
                        <div className="h-1 w-24 bg-accent mx-auto" />
                    </motion.div>
                </div>

                <motion.div
                    variants={container}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
                >
                    {displayCategories.map((category) => (
                        <motion.div key={category.id} variants={item}>
                            <Link
                                href={category.link}
                                className="group relative h-[450px] overflow-hidden rounded-sm block shadow-lg hover:shadow-2xl transition-all duration-500"
                            >
                                <Image
                                    src={getOptimizedImageUrl(category.image, 800)}
                                    alt={category.name}
                                    fill
                                    className="object-cover transition-all duration-1000 ease-out group-hover:scale-110"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#001a14]/90 via-[#001a14]/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-700 z-10" />

                                <div className="absolute bottom-6 left-6 right-6 p-6 glass-dark rounded-xl transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500 shadow-2xl z-20">
                                    <h3 className="font-serif text-2xl text-white mb-2 tracking-wide text-glow">{category.name}</h3>
                                    <span className="inline-flex items-center text-accent text-sm font-medium tracking-widest uppercase group-hover:text-white transition-colors">
                                        Explore Collection <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-2" />
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}
