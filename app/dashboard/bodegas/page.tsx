'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import type { Warehouse } from '@/lib/types'
import { CrudPage } from '@/components/crud-page'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyForm = { nombre: '', direccion: '', ciudad: '', capacidad: '' }

export default function BodegasPage() {
  const [data, setData] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/bodegas')
      setData(await res.json())
    } catch { /* handled */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = data.filter(w =>
    w.nombre.toLowerCase().includes(search.toLowerCase()) ||
    w.ciudad.toLowerCase().includes(search.toLowerCase())
  )

  function onNew() {
    setForm(emptyForm)
    setIsEditing(false)
    setEditId(null)
    setIsOpen(true)
  }

  function onEdit(item: Warehouse) {
    setForm({ nombre: item.nombre, direccion: item.direccion, ciudad: item.ciudad, capacidad: String(item.capacidad) })
    setIsEditing(true)
    setEditId(item.id)
    setIsOpen(true)
  }

  async function onDelete(id: number) {
    await apiFetch(`/api/bodegas/${id}`, { method: 'DELETE' })
    load()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const body = { ...form, capacidad: Number(form.capacidad) }
    if (isEditing && editId) {
      await apiFetch(`/api/bodegas/${editId}`, { method: 'PUT', body: JSON.stringify(body) })
    } else {
      await apiFetch('/api/bodegas', { method: 'POST', body: JSON.stringify(body) })
    }
    setIsOpen(false)
    load()
  }

  const columns = [
    { key: 'id' as const, label: 'ID' },
    { key: 'nombre' as const, label: 'Nombre' },
    { key: 'direccion' as const, label: 'Direccion' },
    { key: 'ciudad' as const, label: 'Ciudad' },
    { key: 'capacidad' as const, label: 'Capacidad', render: (item: Warehouse) => `${item.capacidad.toLocaleString()} m3` },
  ]

  const formFields = (
    <>
      <div className="flex flex-col gap-2">
        <Label>Nombre</Label>
        <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Direccion</Label>
        <Input value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Ciudad</Label>
        <Input value={form.ciudad} onChange={e => setForm({ ...form, ciudad: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Capacidad (m3)</Label>
        <Input type="number" value={form.capacidad} onChange={e => setForm({ ...form, capacidad: e.target.value })} required />
      </div>
    </>
  )

  return (
    <CrudPage
      title="Bodegas"
      description="Gestion de bodegas para logistica terrestre"
      data={filtered}
      columns={columns}
      formFields={formFields}
      onSubmit={onSubmit}
      onEdit={onEdit}
      onDelete={onDelete}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      isEditing={isEditing}
      onNew={onNew}
      loading={loading}
      searchPlaceholder="Buscar por nombre o ciudad..."
      searchValue={search}
      onSearchChange={setSearch}
    />
  )
}
