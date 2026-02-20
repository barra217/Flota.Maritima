'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import type { Client } from '@/lib/types'
import { CrudPage } from '@/components/crud-page'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyForm = { nombre: '', email: '', telefono: '', direccion: '' }

export default function ClientesPage() {
  const [data, setData] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/clientes')
      setData(await res.json())
    } catch { /* handled */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = data.filter(c =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  function onNew() {
    setForm(emptyForm)
    setIsEditing(false)
    setEditId(null)
    setIsOpen(true)
  }

  function onEdit(item: Client) {
    setForm({ nombre: item.nombre, email: item.email, telefono: item.telefono, direccion: item.direccion })
    setIsEditing(true)
    setEditId(item.id)
    setIsOpen(true)
  }

  async function onDelete(id: number) {
    await apiFetch(`/api/clientes/${id}`, { method: 'DELETE' })
    load()
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (isEditing && editId) {
      await apiFetch(`/api/clientes/${editId}`, { method: 'PUT', body: JSON.stringify(form) })
    } else {
      await apiFetch('/api/clientes', { method: 'POST', body: JSON.stringify(form) })
    }
    setIsOpen(false)
    load()
  }

  const columns = [
    { key: 'id' as const, label: 'ID' },
    { key: 'nombre' as const, label: 'Nombre' },
    { key: 'email' as const, label: 'Email' },
    { key: 'telefono' as const, label: 'Telefono' },
    { key: 'direccion' as const, label: 'Direccion' },
  ]

  const formFields = (
    <>
      <div className="flex flex-col gap-2">
        <Label>Nombre</Label>
        <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Email</Label>
        <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Telefono</Label>
        <Input value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Direccion</Label>
        <Input value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
      </div>
    </>
  )

  return (
    <CrudPage
      title="Clientes"
      description="Gestion de clientes del sistema"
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
      searchPlaceholder="Buscar por nombre o email..."
      searchValue={search}
      onSearchChange={setSearch}
    />
  )
}
