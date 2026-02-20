import { NextResponse } from 'next/server'
import { getProductType, updateProductType, deleteProductType } from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const pt = getProductType(Number(id))
  if (!pt) return NextResponse.json({ error: 'Tipo de producto no encontrado' }, { status: 404 })
  return NextResponse.json(pt)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const { id } = await params
    const data = await req.json()
    const updated = updateProductType(Number(id), data)
    if (!updated) return NextResponse.json({ error: 'Tipo de producto no encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const deleted = deleteProductType(Number(id))
  if (!deleted) return NextResponse.json({ error: 'Tipo de producto no encontrado' }, { status: 404 })
  return NextResponse.json({ message: 'Tipo de producto eliminado' })
}
