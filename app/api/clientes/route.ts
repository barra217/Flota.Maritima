import { NextResponse } from 'next/server'
import { getClients, createClient } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  return NextResponse.json(getClients())
}

export async function POST(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const data = await req.json()
    if (!data.nombre || !data.email) {
      return NextResponse.json({ error: 'Nombre y email son requeridos' }, { status: 400 })
    }
    const client = createClient(data)
    return NextResponse.json(client, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
