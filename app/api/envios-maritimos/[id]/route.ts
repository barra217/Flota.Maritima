import { NextResponse } from 'next/server'
import {
  getMaritimeShipment, updateMaritimeShipment, deleteMaritimeShipment,
  validateNumeroFlota, validateNumeroGuia, isGuiaUnique
} from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const s = getMaritimeShipment(Number(id))
  if (!s) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
  return NextResponse.json(s)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const { id } = await params
    const data = await req.json()
    const errors: string[] = []

    if (data.numeroFlota && !validateNumeroFlota(data.numeroFlota)) {
      errors.push('Numero de flota invalido (formato: ABC1234D)')
    }
    if (data.numeroGuia && !validateNumeroGuia(data.numeroGuia)) {
      errors.push('Numero de guia invalido (10 caracteres alfanumericos)')
    }
    if (data.numeroGuia && !isGuiaUnique(data.numeroGuia, Number(id), 'maritime')) {
      errors.push('Numero de guia ya existe')
    }

    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 422 })
    }

    const updated = updateMaritimeShipment(Number(id), data)
    if (!updated) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const deleted = deleteMaritimeShipment(Number(id))
  if (!deleted) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
  return NextResponse.json({ message: 'Envio eliminado' })
}
