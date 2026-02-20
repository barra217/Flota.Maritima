'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import type { Client, ProductType, Port } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Trash2, Search, Ship, AlertCircle } from 'lucide-react'

interface EnrichedShipment {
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
  clienteNombre: string
  tipoProductoNombre: string
  puertoNombre: string
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)
}

const emptyForm = {
  clienteId: '', tipoProductoId: '', cantidad: '', fechaEntrega: '',
  puertoId: '', precioEnvio: '', numeroFlota: '', numeroGuia: '',
}

export default function EnviosMaritimosPage() {
  const [data, setData] = useState<EnrichedShipment[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<ProductType[]>([])
  const [portsData, setPortsData] = useState<Port[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterClient, setFilterClient] = useState('all')
  const [filterProduct, setFilterProduct] = useState('all')
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<string[]>([])
  const [deleteId, setDeleteId] = useState<number | null>(null)

  async function load() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterClient !== 'all') params.set('clienteId', filterClient)
      if (filterProduct !== 'all') params.set('tipoProductoId', filterProduct)
      const [sRes, cRes, pRes, puRes] = await Promise.all([
        apiFetch(`/api/envios-maritimos?${params.toString()}`),
        apiFetch('/api/clientes'),
        apiFetch('/api/tipos-producto'),
        apiFetch('/api/puertos'),
      ])
      setData(await sRes.json())
      setClients(await cRes.json())
      setProducts(await pRes.json())
      setPortsData(await puRes.json())
    } catch { /* handled */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [filterClient, filterProduct])

  const filtered = data.filter(s =>
    s.numeroGuia.toLowerCase().includes(search.toLowerCase()) ||
    s.clienteNombre.toLowerCase().includes(search.toLowerCase()) ||
    s.numeroFlota.toLowerCase().includes(search.toLowerCase())
  )

  function onNew() {
    setForm(emptyForm)
    setIsEditing(false)
    setEditId(null)
    setErrors([])
    setIsOpen(true)
  }

  function onEdit(item: EnrichedShipment) {
    setForm({
      clienteId: String(item.clienteId),
      tipoProductoId: String(item.tipoProductoId),
      cantidad: String(item.cantidad),
      fechaEntrega: item.fechaEntrega,
      puertoId: String(item.puertoId),
      precioEnvio: String(item.precioEnvio),
      numeroFlota: item.numeroFlota,
      numeroGuia: item.numeroGuia,
    })
    setIsEditing(true)
    setEditId(item.id)
    setErrors([])
    setIsOpen(true)
  }

  async function onDelete(id: number) {
    await apiFetch(`/api/envios-maritimos/${id}`, { method: 'DELETE' })
    load()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    const body = {
      clienteId: Number(form.clienteId),
      tipoProductoId: Number(form.tipoProductoId),
      cantidad: Number(form.cantidad),
      fechaEntrega: form.fechaEntrega,
      puertoId: Number(form.puertoId),
      precioEnvio: Number(form.precioEnvio),
      numeroFlota: form.numeroFlota.toUpperCase(),
      numeroGuia: form.numeroGuia.toUpperCase(),
    }

    let res: Response
    if (isEditing && editId) {
      res = await apiFetch(`/api/envios-maritimos/${editId}`, { method: 'PUT', body: JSON.stringify(body) })
    } else {
      res = await apiFetch('/api/envios-maritimos', { method: 'POST', body: JSON.stringify(body) })
    }

    if (!res.ok) {
      const err = await res.json()
      setErrors(err.errors || [err.error || 'Error desconocido'])
      return
    }
    setIsOpen(false)
    load()
  }

  // Calculate preview discount (maritime = 3%)
  const cantidad = Number(form.cantidad) || 0
  const precio = Number(form.precioEnvio) || 0
  const descuento = cantidad > 10 ? precio * 0.03 : 0
  const precioFinal = precio - descuento

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-accent/10 p-2 text-accent">
            <Ship className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Envios Maritimos</h1>
            <p className="text-muted-foreground">Gestion de envios por via maritima</p>
          </div>
        </div>
        <Button onClick={onNew} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Envio
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por guia, cliente, flota..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterClient} onValueChange={setFilterClient}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Todos los clientes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los clientes</SelectItem>
            {clients.map(c => (
              <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterProduct} onValueChange={setFilterProduct}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Todos los productos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los productos</SelectItem>
            {products.map(p => (
              <SelectItem key={p.id} value={String(p.id)}>{p.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="border-border">
        <CardHeader className="py-4">
          <CardTitle className="text-base text-foreground">
            {filtered.length} envio{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guia</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Producto</TableHead>
                  <TableHead>Cant.</TableHead>
                  <TableHead>Flota</TableHead>
                  <TableHead>Puerto</TableHead>
                  <TableHead>Fecha Entrega</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Descuento</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">Cargando...</TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">No se encontraron envios</TableCell>
                  </TableRow>
                ) : (
                  filtered.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-sm">{s.numeroGuia}</TableCell>
                      <TableCell>{s.clienteNombre}</TableCell>
                      <TableCell>{s.tipoProductoNombre}</TableCell>
                      <TableCell>
                        {s.cantidad}
                        {s.cantidad > 10 && <Badge variant="secondary" className="ml-2 text-xs">-3%</Badge>}
                      </TableCell>
                      <TableCell className="font-mono">{s.numeroFlota}</TableCell>
                      <TableCell>{s.puertoNombre}</TableCell>
                      <TableCell>{s.fechaEntrega}</TableCell>
                      <TableCell>{formatCurrency(s.precioNormal)}</TableCell>
                      <TableCell className={s.descuento > 0 ? 'text-accent font-medium' : ''}>
                        {s.descuento > 0 ? formatCurrency(s.descuento) : '-'}
                      </TableCell>
                      <TableCell className="font-semibold">{formatCurrency(s.precioFinal)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => onEdit(s)} aria-label="Editar">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(s.id)} aria-label="Eliminar"
                            className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Editar' : 'Nuevo'} Envio Maritimo</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Modifique los campos y guarde los cambios.' : 'Complete los datos del nuevo envio maritimo.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {errors.length > 0 && (
              <div className="rounded-lg bg-destructive/10 p-3">
                {errors.map((err, i) => (
                  <p key={i} className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {err}
                  </p>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Cliente</Label>
                <Select value={form.clienteId} onValueChange={v => setForm({ ...form, clienteId: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>
                    {clients.map(c => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Tipo Producto</Label>
                <Select value={form.tipoProductoId} onValueChange={v => setForm({ ...form, tipoProductoId: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={String(p.id)}>{p.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Cantidad</Label>
                <Input type="number" min="1" value={form.cantidad} onChange={e => setForm({ ...form, cantidad: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Fecha Entrega</Label>
                <Input type="date" value={form.fechaEntrega} onChange={e => setForm({ ...form, fechaEntrega: e.target.value })} required />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Puerto</Label>
              <Select value={form.puertoId} onValueChange={v => setForm({ ...form, puertoId: v })}>
                <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  {portsData.map(p => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.nombre} - {p.ubicacion}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>No. Flota (ABC1234D)</Label>
                <Input value={form.numeroFlota} onChange={e => setForm({ ...form, numeroFlota: e.target.value.toUpperCase() })}
                  placeholder="ABC1234D" maxLength={8} required className="font-mono uppercase" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>No. Guia (10 char)</Label>
                <Input value={form.numeroGuia} onChange={e => setForm({ ...form, numeroGuia: e.target.value.toUpperCase() })}
                  placeholder="MAR0000001" maxLength={10} required className="font-mono uppercase" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Precio Envio (COP)</Label>
              <Input type="number" min="1" value={form.precioEnvio} onChange={e => setForm({ ...form, precioEnvio: e.target.value })} required />
            </div>

            {/* Discount Preview */}
            {precio > 0 && (
              <Card className={cantidad > 10 ? 'border-accent/30 bg-accent/5' : 'border-border'}>
                <CardContent className="py-3">
                  <div className="flex flex-col gap-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Precio normal:</span>
                      <span className="text-foreground">{formatCurrency(precio)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Descuento {cantidad > 10 ? '(3%)' : '(0%)'}:
                      </span>
                      <span className={descuento > 0 ? 'font-medium text-accent' : 'text-foreground'}>
                        {descuento > 0 ? `-${formatCurrency(descuento)}` : formatCurrency(0)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1">
                      <span className="font-medium text-foreground">Precio final:</span>
                      <span className="font-bold text-foreground">{formatCurrency(precioFinal)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
              <Button type="submit">{isEditing ? 'Guardar Cambios' : 'Crear Envio'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta accion no se puede deshacer. El envio sera eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteId !== null) {
                  onDelete(deleteId)
                  setDeleteId(null)
                }
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
