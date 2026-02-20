'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import type { ProductType } from '@/lib/types'
import { CrudPage } from '@/components/crud-page'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const emptyForm = { nombre: '', descripcion: '' }

export default function ProductosPage() {
  const [data, setData] = useState<ProductType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/tipos-producto')
      setData(await res.json())
    } catch { /* handled */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = data.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase())
  )

  function onNew() {
    setForm(emptyForm)
    setIsEditing(false)
    setEditId(null)
    setIsOpen(true)
  }

  function onEdit(item: ProductType) {
    setForm({ nombre: item.nombre, descripcion: item.descripcion })
    setIsEditing(true)
    setEditId(item.id)
    setIsOpen(true)
  }

  async function onDelete(id: number) {
    await apiFetch(`/api/tipos-producto/${id}`, { method: 'DELETE' })
    load()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (isEditing && editId) {
      await apiFetch(`/api/tipos-producto/${editId}`, { method: 'PUT', body: JSON.stringify(form) })
    } else {
      await apiFetch('/api/tipos-producto', { method: 'POST', body: JSON.stringify(form) })
    }
    setIsOpen(false)
    load()
  }

  const columns = [
    { key: 'id' as const, label: 'ID' },
    { key: 'nombre' as const, label: 'Nombre' },
    { key: 'descripcion' as const, label: 'Descripcion' },
  ]

  const formFields = (
    <>
      <div className="flex flex-col gap-2">
        <Label>Nombre</Label>
        <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Descripcion</Label>
        <Textarea value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} rows={3} />
      </div>
    </>
  )

  return (
    <CrudPage
      title="Tipos de Producto"
      description="Gestion de tipos de producto disponibles"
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
      searchPlaceholder="Buscar por nombre..."
      searchValue={search}
      onSearchChange={setSearch}
    />
  )
}
