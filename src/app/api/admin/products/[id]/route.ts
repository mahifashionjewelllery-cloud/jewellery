import { NextRequest, NextResponse } from 'next/server'
import { checkAdminAccess } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const { supabaseAdmin, error, status } = await checkAdminAccess()
    if (error || !supabaseAdmin) {
        return NextResponse.json({ error }, { status })
    }

    // Remove images first to avoid orphaned rows
    const { error: imagesError } = await supabaseAdmin
        .from('product_images')
        .delete()
        .eq('product_id', id)

    if (imagesError) {
        return NextResponse.json({ error: imagesError.message }, { status: 500 })
    }

    const { error: productError } = await supabaseAdmin
        .from('products')
        .delete()
        .eq('id', id)

    if (productError) {
        return NextResponse.json({ error: productError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
