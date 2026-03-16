import { NextResponse } from 'next/server'
import {
  decodeCursor,
  encodeCursor,
  listProducts,
} from '@/modules/catalog/data/catalog-repo'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const metal = url.searchParams.get('metal') ?? 'all'
    const purityParam = url.searchParams.get('purity')
    const purities = purityParam
      ? purityParam
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
      : undefined
    const search = url.searchParams.get('q') ?? undefined
    const limit = url.searchParams.get('limit')
    const cursor = decodeCursor(url.searchParams.get('cursor'))
    const collectionId = url.searchParams.get('collectionId')
    const featured = url.searchParams.get('featured') === 'true'

    const result = await listProducts({
      metal,
      purities,
      search,
      limit: limit ? Number(limit) : undefined,
      cursor,
      collectionId: collectionId || undefined,
      featured,
    })

    return NextResponse.json({
      items: result.items,
      nextCursor: encodeCursor(result.nextCursor),
    })
  } catch (error) {
    console.error('catalog api error', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
