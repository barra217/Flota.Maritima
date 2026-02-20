import { NextResponse } from 'next/server'
import { getWarehouses, createWarehouse } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  return NextResponse.json(getWarehouses())
}

export async function POST(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const data = await req.json()
    if (!data.nombre || !data.ciudad) {
      return NextResponse.json({ error: 'Nombre y ciudad son requeridos' }, { status: 400 })
    }
    const wh = createWarehouse(data)
    return NextResponse.json(wh, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
