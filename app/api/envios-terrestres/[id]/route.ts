import { NextResponse } from 'next/server'
import {
  getTerrestrialShipment, updateTerrestrialShipment, deleteTerrestrialShipment,
  validatePlaca, validateNumeroGuia, isGuiaUnique
} from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const s = getTerrestrialShipment(Number(id))
  if (!s) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
  return NextResponse.json(s)
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const { id } = await params
    const data = await req.json()
    const errors: string[] = []

    if (data.placa && !validatePlaca(data.placa)) {
      errors.push('Placa invalida (formato: ABC123)')
    }
    if (data.numeroGuia && !validateNumeroGuia(data.numeroGuia)) {
      errors.push('Numero de guia invalido (10 caracteres alfanumericos)')
    }
    if (data.numeroGuia && !isGuiaUnique(data.numeroGuia, Number(id), 'terrestrial')) {
      errors.push('Numero de guia ya existe')
    }

    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 422 })
    }

    const updated = updateTerrestrialShipment(Number(id), data)
    if (!updated) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const { id } = await params
  const deleted = deleteTerrestrialShipment(Number(id))
  if (!deleted) return NextResponse.json({ error: 'Envio no encontrado' }, { status: 404 })
  return NextResponse.json({ message: 'Envio eliminado' })
}
