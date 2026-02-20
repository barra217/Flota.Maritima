import { NextResponse } from 'next/server'
import { getPorts, createPort } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  return NextResponse.json(getPorts())
}

export async function POST(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const data = await req.json()
    if (!data.nombre || !data.ubicacion) {
      return NextResponse.json({ error: 'Nombre y ubicacion son requeridos' }, { status: 400 })
    }
    const port = createPort(data)
    return NextResponse.json(port, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
