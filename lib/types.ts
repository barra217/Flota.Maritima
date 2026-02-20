export interface Client {
  id: number
  nombre: string
  email: string
  telefono: string
  direccion: string
}

export interface ProductType {
  id: number
  nombre: string
  descripcion: string
}

export interface Warehouse {
  id: number
  nombre: string
  direccion: string
  ciudad: string
  capacidad: number
}

export interface Port {
  id: number
  nombre: string
  ubicacion: string
  pais: string
  capacidad: number
}

export interface TerrestrialShipment {
  id: number
  clienteId: number
  tipoProductoId: number
  cantidad: number
  fechaRegistro: string
  fechaEntrega: string
  bodegaId: number
  precioEnvio: number
  placa: string
  numeroGuia: string
  precioNormal: number
  descuento: number
  precioFinal: number
}

export interface MaritimeShipment {
  id: number
  clienteId: number
  tipoProductoId: number
  cantidad: number
  fechaRegistro: string
  fechaEntrega: string
  puertoId: number
  precioEnvio: number
  numeroFlota: string
  numeroGuia: string
  precioNormal: number
  descuento: number
  precioFinal: number
}
