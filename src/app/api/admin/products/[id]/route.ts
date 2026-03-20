import { NextRequest, NextResponse } from 'next/server'
import { checkAdminAccess } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const { supabaseAdmin, error, status } = await checkAdminAccess()
    if (error || !supabaseAdmin) {
        return NextResponse.json({ error }, { status })
    }

    const { error: productError } = await supabaseAdmin
        .from('products')
        .update({ 
            is_deleted: true,
            created_at: new Date().toISOString() // Optional: update timestamp or leave it
        })
        .eq('id', id)

    if (productError) {
        return NextResponse.json({ error: productError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
