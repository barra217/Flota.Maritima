import { NextResponse } from 'next/server'
import { getProductTypes, createProductType } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  return NextResponse.json(getProductTypes())
}

export async function POST(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const data = await req.json()
    if (!data.nombre) {
      return NextResponse.json({ error: 'Nombre es requerido' }, { status: 400 })
    }
    const pt = createProductType(data)
    return NextResponse.json(pt, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
