import { NextResponse } from 'next/server'
import { getClient, updateClient, deleteClient } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const client = getClient(Number(id))
  if (!client) return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })
  return NextResponse.json(client)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const { id } = await params
    const data = await req.json()
    const updated = updateClient(Number(id), data)
    if (!updated) return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const deleted = deleteClient(Number(id))
  if (!deleted) return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })
  return NextResponse.json({ message: 'Cliente eliminado' })
}
