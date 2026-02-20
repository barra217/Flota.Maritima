'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import type { Port } from '@/lib/types'
import { CrudPage } from '@/components/crud-page'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyForm = { nombre: '', ubicacion: '', pais: '', capacidad: '' }

export default function PuertosPage() {
  const [data, setData] = useState<Port[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/puertos')
      setData(await res.json())
    } catch { /* handled */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = data.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    p.pais.toLowerCase().includes(search.toLowerCase())
  )

  function onNew() {
    setForm(emptyForm)
    setIsEditing(false)
    setEditId(null)
    setIsOpen(true)
  }

  function onEdit(item: Port) {
    setForm({ nombre: item.nombre, ubicacion: item.ubicacion, pais: item.pais, capacidad: String(item.capacidad) })
    setIsEditing(true)
    setEditId(item.id)
    setIsOpen(true)
  }

  async function onDelete(id: number) {
    await apiFetch(`/api/puertos/${id}`, { method: 'DELETE' })
    load()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const body = { ...form, capacidad: Number(form.capacidad) }
    if (isEditing && editId) {
      await apiFetch(`/api/puertos/${editId}`, { method: 'PUT', body: JSON.stringify(body) })
    } else {
      await apiFetch('/api/puertos', { method: 'POST', body: JSON.stringify(body) })
    }
    setIsOpen(false)
    load()
  }

  const columns = [
    { key: 'id' as const, label: 'ID' },
    { key: 'nombre' as const, label: 'Nombre' },
    { key: 'ubicacion' as const, label: 'Ubicacion' },
    { key: 'pais' as const, label: 'Pais' },
    { key: 'capacidad' as const, label: 'Capacidad', render: (item: Port) => `${item.capacidad.toLocaleString()} TEU` },
  ]

  const formFields = (
    <>
      <div className="flex flex-col gap-2">
        <Label>Nombre</Label>
        <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Ubicacion</Label>
        <Input value={form.ubicacion} onChange={e => setForm({ ...form, ubicacion: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Pais</Label>
        <Input value={form.pais} onChange={e => setForm({ ...form, pais: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Capacidad (TEU)</Label>
        <Input type="number" value={form.capacidad} onChange={e => setForm({ ...form, capacidad: e.target.value })} required />
      </div>
    </>
  )

  return (
    <CrudPage
      title="Puertos"
      description="Gestion de puertos para logistica maritima"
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
      searchPlaceholder="Buscar por nombre o pais..."
      searchValue={search}
      onSearchChange={setSearch}
    />
  )
}
