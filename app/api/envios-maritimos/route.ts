import { NextResponse } from 'next/server'
import {
  getMaritimeShipments, createMaritimeShipment,
  validateNumeroFlota, validateNumeroGuia, isGuiaUnique, getClients, getProductTypes, getPorts
} from '@/lib/data-store'
import { authMiddleware, unauthorizedResponse } from '@/app/api/_middleware'

export async function GET(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  const url = new URL(req.url)
  const clienteId = url.searchParams.get('clienteId')
  const tipoProductoId = url.searchParams.get('tipoProductoId')
  const fechaDesde = url.searchParams.get('fechaDesde')
  const fechaHasta = url.searchParams.get('fechaHasta')

  let shipments = getMaritimeShipments()
  if (clienteId) shipments = shipments.filter(s => s.clienteId === Number(clienteId))
  if (tipoProductoId) shipments = shipments.filter(s => s.tipoProductoId === Number(tipoProductoId))
  if (fechaDesde) shipments = shipments.filter(s => s.fechaRegistro >= fechaDesde)
  if (fechaHasta) shipments = shipments.filter(s => s.fechaRegistro <= fechaHasta)

  const clients = getClients()
  const productTypes = getProductTypes()
  const portsData = getPorts()

  const enriched = shipments.map(s => ({
    ...s,
    clienteNombre: clients.find(c => c.id === s.clienteId)?.nombre || 'Desconocido',
    tipoProductoNombre: productTypes.find(p => p.id === s.tipoProductoId)?.nombre || 'Desconocido',
    puertoNombre: portsData.find(p => p.id === s.puertoId)?.nombre || 'Desconocido',
  }))

  return NextResponse.json(enriched)
}

export async function POST(req: Request) {
  if (!authMiddleware(req)) return unauthorizedResponse()
  try {
    const data = await req.json()
    const errors: string[] = []

    if (!data.clienteId) errors.push('Cliente es requerido')
    if (!data.tipoProductoId) errors.push('Tipo de producto es requerido')
    if (!data.cantidad || data.cantidad < 1) errors.push('Cantidad debe ser mayor a 0')
    if (!data.fechaEntrega) errors.push('Fecha de entrega es requerida')
    if (!data.puertoId) errors.push('Puerto es requerido')
    if (!data.precioEnvio || data.precioEnvio <= 0) errors.push('Precio debe ser mayor a 0')

    if (!data.numeroFlota || !validateNumeroFlota(data.numeroFlota)) {
      errors.push('Numero de flota invalido (formato: ABC1234D)')
    }
    if (!data.numeroGuia || !validateNumeroGuia(data.numeroGuia)) {
      errors.push('Numero de guia invalido (10 caracteres alfanumericos)')
    }
    if (data.numeroGuia && !isGuiaUnique(data.numeroGuia)) {
      errors.push('Numero de guia ya existe')
    }

    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 422 })
    }

    const shipment = createMaritimeShipment({
      ...data,
      fechaRegistro: new Date().toISOString().split('T')[0],
    })
    return NextResponse.json(shipment, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
