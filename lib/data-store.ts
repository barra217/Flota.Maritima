import type { Client, ProductType, Warehouse, Port, TerrestrialShipment, MaritimeShipment } from './types'

// Seed data
const initialClients: Client[] = [
  { id: 1, nombre: 'Transportes del Valle S.A.', email: 'contacto@tvalle.com', telefono: '601-555-0100', direccion: 'Calle 45 #12-30, Bogota' },
  { id: 2, nombre: 'Logistica Andina Ltda.', email: 'info@landina.co', telefono: '604-555-0200', direccion: 'Carrera 7 #80-15, Medellin' },
  { id: 3, nombre: 'Comercial Pacifico SAS', email: 'ventas@cpacifico.com', telefono: '602-555-0300', direccion: 'Av. 3N #25-60, Cali' },
]

const initialProductTypes: ProductType[] = [
  { id: 1, nombre: 'Electronica', descripcion: 'Equipos electronicos y componentes' },
  { id: 2, nombre: 'Alimentos', descripcion: 'Productos alimenticios perecederos y no perecederos' },
  { id: 3, nombre: 'Textiles', descripcion: 'Ropa, telas y materiales textiles' },
  { id: 4, nombre: 'Maquinaria', descripcion: 'Maquinaria pesada e industrial' },
]

const initialWarehouses: Warehouse[] = [
  { id: 1, nombre: 'Bodega Central Bogota', direccion: 'Zona Industrial, Lote 15', ciudad: 'Bogota', capacidad: 5000 },
  { id: 2, nombre: 'Bodega Norte Barranquilla', direccion: 'Via 40 #72-100', ciudad: 'Barranquilla', capacidad: 3000 },
  { id: 3, nombre: 'Bodega Sur Cali', direccion: 'Parque Industrial, Bod. 8', ciudad: 'Cali', capacidad: 4000 },
]

const initialPorts: Port[] = [
  { id: 1, nombre: 'Puerto de Cartagena', ubicacion: 'Bahia de Cartagena', pais: 'Colombia', capacidad: 10000 },
  { id: 2, nombre: 'Puerto de Buenaventura', ubicacion: 'Costa Pacifica', pais: 'Colombia', capacidad: 8000 },
  { id: 3, nombre: 'Puerto de Santa Marta', ubicacion: 'Costa Caribe', pais: 'Colombia', capacidad: 6000 },
]

const initialTerrestrialShipments: TerrestrialShipment[] = [
  {
    id: 1, clienteId: 1, tipoProductoId: 1, cantidad: 15, fechaRegistro: '2026-01-15',
    fechaEntrega: '2026-01-20', bodegaId: 1, precioEnvio: 2500000, placa: 'ABC123',
    numeroGuia: 'TRR0000001', precioNormal: 2500000, descuento: 125000, precioFinal: 2375000,
  },
  {
    id: 2, clienteId: 2, tipoProductoId: 2, cantidad: 5, fechaRegistro: '2026-01-18',
    fechaEntrega: '2026-01-25', bodegaId: 2, precioEnvio: 1800000, placa: 'XYZ789',
    numeroGuia: 'TRR0000002', precioNormal: 1800000, descuento: 0, precioFinal: 1800000,
  },
]

const initialMaritimeShipments: MaritimeShipment[] = [
  {
    id: 1, clienteId: 1, tipoProductoId: 4, cantidad: 20, fechaRegistro: '2026-02-01',
    fechaEntrega: '2026-02-28', puertoId: 1, precioEnvio: 15000000, numeroFlota: 'ABC1234D',
    numeroGuia: 'MAR0000001', precioNormal: 15000000, descuento: 450000, precioFinal: 14550000,
  },
  {
    id: 2, clienteId: 3, tipoProductoId: 3, cantidad: 8, fechaRegistro: '2026-02-05',
    fechaEntrega: '2026-03-10', puertoId: 2, precioEnvio: 9500000, numeroFlota: 'XYZ5678A',
    numeroGuia: 'MAR0000002', precioNormal: 9500000, descuento: 0, precioFinal: 9500000,
  },
]

// In-memory store (simulates backend)
let clients = [...initialClients]
let productTypes = [...initialProductTypes]
let warehouses = [...initialWarehouses]
let ports = [...initialPorts]
let terrestrialShipments = [...initialTerrestrialShipments]
let maritimeShipments = [...initialMaritimeShipments]

let nextId = {
  clients: 4,
  productTypes: 5,
  warehouses: 4,
  ports: 4,
  terrestrialShipments: 3,
  maritimeShipments: 3,
}

// ============ CLIENTS ============
export function getClients(): Client[] {
  return clients
}
export function getClient(id: number): Client | undefined {
  return clients.find(c => c.id === id)
}
export function createClient(data: Omit<Client, 'id'>): Client {
  const client = { id: nextId.clients++, ...data }
  clients.push(client)
  return client
}
export function updateClient(id: number, data: Partial<Client>): Client | null {
  const idx = clients.findIndex(c => c.id === id)
  if (idx === -1) return null
  clients[idx] = { ...clients[idx], ...data }
  return clients[idx]
}
export function deleteClient(id: number): boolean {
  const len = clients.length
  clients = clients.filter(c => c.id !== id)
  return clients.length < len
}

// ============ PRODUCT TYPES ============
export function getProductTypes(): ProductType[] {
  return productTypes
}
export function getProductType(id: number): ProductType | undefined {
  return productTypes.find(p => p.id === id)
}
export function createProductType(data: Omit<ProductType, 'id'>): ProductType {
  const pt = { id: nextId.productTypes++, ...data }
  productTypes.push(pt)
  return pt
}
export function updateProductType(id: number, data: Partial<ProductType>): ProductType | null {
  const idx = productTypes.findIndex(p => p.id === id)
  if (idx === -1) return null
  productTypes[idx] = { ...productTypes[idx], ...data }
  return productTypes[idx]
}
export function deleteProductType(id: number): boolean {
  const len = productTypes.length
  productTypes = productTypes.filter(p => p.id !== id)
  return productTypes.length < len
}

// ============ WAREHOUSES ============
export function getWarehouses(): Warehouse[] {
  return warehouses
}
export function getWarehouse(id: number): Warehouse | undefined {
  return warehouses.find(w => w.id === id)
}
export function createWarehouse(data: Omit<Warehouse, 'id'>): Warehouse {
  const wh = { id: nextId.warehouses++, ...data }
  warehouses.push(wh)
  return wh
}
export function updateWarehouse(id: number, data: Partial<Warehouse>): Warehouse | null {
  const idx = warehouses.findIndex(w => w.id === id)
  if (idx === -1) return null
  warehouses[idx] = { ...warehouses[idx], ...data }
  return warehouses[idx]
}
export function deleteWarehouse(id: number): boolean {
  const len = warehouses.length
  warehouses = warehouses.filter(w => w.id !== id)
  return warehouses.length < len
}

// ============ PORTS ============
export function getPorts(): Port[] {
  return ports
}
export function getPort(id: number): Port | undefined {
  return ports.find(p => p.id === id)
}
export function createPort(data: Omit<Port, 'id'>): Port {
  const port = { id: nextId.ports++, ...data }
  ports.push(port)
  return port
}
export function updatePort(id: number, data: Partial<Port>): Port | null {
  const idx = ports.findIndex(p => p.id === id)
  if (idx === -1) return null
  ports[idx] = { ...ports[idx], ...data }
  return ports[idx]
}
export function deletePort(id: number): boolean {
  const len = ports.length
  ports = ports.filter(p => p.id !== id)
  return ports.length < len
}

// ============ TERRESTRIAL SHIPMENTS ============
export function getTerrestrialShipments(): TerrestrialShipment[] {
  return terrestrialShipments
}
export function getTerrestrialShipment(id: number): TerrestrialShipment | undefined {
  return terrestrialShipments.find(s => s.id === id)
}
export function createTerrestrialShipment(data: Omit<TerrestrialShipment, 'id' | 'precioNormal' | 'descuento' | 'precioFinal'>): TerrestrialShipment {
  const precioNormal = data.precioEnvio
  const descuento = data.cantidad > 10 ? precioNormal * 0.05 : 0
  const precioFinal = precioNormal - descuento
  const shipment: TerrestrialShipment = {
    id: nextId.terrestrialShipments++,
    ...data,
    precioNormal,
    descuento,
    precioFinal,
  }
  terrestrialShipments.push(shipment)
  return shipment
}
export function updateTerrestrialShipment(id: number, data: Partial<TerrestrialShipment>): TerrestrialShipment | null {
  const idx = terrestrialShipments.findIndex(s => s.id === id)
  if (idx === -1) return null
  const updated = { ...terrestrialShipments[idx], ...data }
  // Recalculate discount
  updated.precioNormal = updated.precioEnvio
  updated.descuento = updated.cantidad > 10 ? updated.precioNormal * 0.05 : 0
  updated.precioFinal = updated.precioNormal - updated.descuento
  terrestrialShipments[idx] = updated
  return updated
}
export function deleteTerrestrialShipment(id: number): boolean {
  const len = terrestrialShipments.length
  terrestrialShipments = terrestrialShipments.filter(s => s.id !== id)
  return terrestrialShipments.length < len
}

// ============ MARITIME SHIPMENTS ============
export function getMaritimeShipments(): MaritimeShipment[] {
  return maritimeShipments
}
export function getMaritimeShipment(id: number): MaritimeShipment | undefined {
  return maritimeShipments.find(s => s.id === id)
}
export function createMaritimeShipment(data: Omit<MaritimeShipment, 'id' | 'precioNormal' | 'descuento' | 'precioFinal'>): MaritimeShipment {
  const precioNormal = data.precioEnvio
  const descuento = data.cantidad > 10 ? precioNormal * 0.03 : 0
  const precioFinal = precioNormal - descuento
  const shipment: MaritimeShipment = {
    id: nextId.maritimeShipments++,
    ...data,
    precioNormal,
    descuento,
    precioFinal,
  }
  maritimeShipments.push(shipment)
  return shipment
}
export function updateMaritimeShipment(id: number, data: Partial<MaritimeShipment>): MaritimeShipment | null {
  const idx = maritimeShipments.findIndex(s => s.id === id)
  if (idx === -1) return null
  const updated = { ...maritimeShipments[idx], ...data }
  updated.precioNormal = updated.precioEnvio
  updated.descuento = updated.cantidad > 10 ? updated.precioNormal * 0.03 : 0
  updated.precioFinal = updated.precioNormal - updated.descuento
  maritimeShipments[idx] = updated
  return updated
}
export function deleteMaritimeShipment(id: number): boolean {
  const len = maritimeShipments.length
  maritimeShipments = maritimeShipments.filter(s => s.id !== id)
  return maritimeShipments.length < len
}

// ============ VALIDATORS ============
export function validatePlaca(placa: string): boolean {
  return /^[A-Z]{3}\d{3}$/.test(placa)
}

export function validateNumeroFlota(flota: string): boolean {
  return /^[A-Z]{3}\d{4}[A-Z]$/.test(flota)
}

export function validateNumeroGuia(guia: string): boolean {
  return /^[A-Za-z0-9]{10}$/.test(guia)
}

export function isGuiaUnique(guia: string, excludeId?: number, type?: 'terrestrial' | 'maritime'): boolean {
  const allTerrestrial = terrestrialShipments.filter(s => excludeId && type === 'terrestrial' ? s.id !== excludeId : true)
  const allMaritime = maritimeShipments.filter(s => excludeId && type === 'maritime' ? s.id !== excludeId : true)
  return !allTerrestrial.some(s => s.numeroGuia === guia) && !allMaritime.some(s => s.numeroGuia === guia)
}

// ============ DISCOUNT CALCULATIONS ============
export function calcTerrestrialDiscount(cantidad: number, precio: number) {
  const descuento = cantidad > 10 ? precio * 0.05 : 0
  return { precioNormal: precio, descuento, precioFinal: precio - descuento }
}

export function calcMaritimeDiscount(cantidad: number, precio: number) {
  const descuento = cantidad > 10 ? precio * 0.03 : 0
  return { precioNormal: precio, descuento, precioFinal: precio - descuento }
}

// ============ AUTH ============
const VALID_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo-logistics-token'

export function authenticate(username: string, password: string): string | null {
  if (username === 'admin' && password === 'admin123') {
    return VALID_TOKEN
  }
  return null
}

export function validateToken(token: string): boolean {
  return token === VALID_TOKEN
}
