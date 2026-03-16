'use client'

import { useEffect } from 'react'
import { TrendingUp } from 'lucide-react'
import { useMetalRatesStore } from '@/store/metalRatesStore'
import { formatCurrency } from '@/lib/utils'

export function MetalRateTicker() {
    const { rates, fetchRates, subscribeToRates, isLoading } = useMetalRatesStore()

    useEffect(() => {
        fetchRates()
        
        // Subscribe to real-time changes
        const unsubscribe = subscribeToRates()
        
        return () => {
            unsubscribe()
        }
    }, [fetchRates, subscribeToRates])

    const displayRates = rates.map((rate) => {
        const label = `${rate.metal_type.charAt(0).toUpperCase()}${rate.metal_type.slice(1)} ${rate.purity}`
        return `${label}: ${formatCurrency(rate.rate_per_gram)}/g`
    })

    return (
        <div className="bg-emerald-950 text-emerald-100 text-xs py-2 overflow-hidden border-b border-emerald-900 relative z-50">
            <div className="max-w-7xl mx-auto px-4 flex items-center">
                <span className="font-bold text-accent mr-4 flex items-center uppercase tracking-wider whitespace-nowrap">
                    <TrendingUp className="h-3 w-3 mr-1" /> Today's Rates
                </span>

                <div className="flex-1 min-w-0 overflow-hidden relative">
                    {isLoading && (
                        <div className="text-emerald-200/70">Loading live rates…</div>
                    )}
                    {!isLoading && displayRates.length === 0 && (
                        <div className="text-emerald-200/70">No live rates configured yet.</div>
                    )}
                    {!isLoading && displayRates.length > 0 && (
                        <div className="animate-marquee whitespace-nowrap flex space-x-8">
                            {displayRates.map((text, idx) => (
                                <span key={`${text}-${idx}`} className="text-white font-medium">
                                    {text}
                                </span>
                            ))}
                            <span className="text-emerald-800">|</span>
                            {displayRates.map((text, idx) => (
                                <span key={`${text}-repeat-${idx}`} className="text-white font-medium">
                                    {text}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
