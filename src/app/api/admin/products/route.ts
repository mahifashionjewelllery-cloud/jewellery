import { NextRequest, NextResponse } from 'next/server'
import { checkAdminAccess } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
    const { supabaseAdmin, error, status } = await checkAdminAccess()
    if (error || !supabaseAdmin) {
        return NextResponse.json({ error }, { status })
    }

    const url = new URL(request.url)
    const limitParam = Number(url.searchParams.get('limit') || '200')
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 500) : 200

    const { data, error: dbError } = await supabaseAdmin
        .from('products')
        .select('id, name, description, metal_type, purity, weight, stock, making_charge_type, making_charge_value, is_featured, created_at')
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(limit)

    if (dbError) {
        return NextResponse.json({ error: dbError.message }, { status: 500 })
    }

    return NextResponse.json({ items: data ?? [] })
}
