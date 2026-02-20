'use client'

import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api-fetch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Package, Warehouse, Anchor, Truck, Ship, DollarSign, TrendingUp } from 'lucide-react'

interface Stats {
  clientes: number
  productos: number
  bodegas: number
  puertos: number
  enviosTerrestres: number
  enviosMaritimos: number
  totalTerrestre: number
  totalMaritimo: number
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    async function loadStats() {
      try {
        const [cRes, pRes, bRes, puRes, tRes, mRes] = await Promise.all([
          apiFetch('/api/clientes'),
          apiFetch('/api/tipos-producto'),
          apiFetch('/api/bodegas'),
          apiFetch('/api/puertos'),
          apiFetch('/api/envios-terrestres'),
          apiFetch('/api/envios-maritimos'),
        ])
        const [c, p, b, pu, t, m] = await Promise.all([
          cRes.json(), pRes.json(), bRes.json(), puRes.json(), tRes.json(), mRes.json(),
        ])
        setStats({
          clientes: c.length,
          productos: p.length,
          bodegas: b.length,
          puertos: pu.length,
          enviosTerrestres: t.length,
          enviosMaritimos: m.length,
          totalTerrestre: t.reduce((sum: number, s: { precioFinal: number }) => sum + s.precioFinal, 0),
          totalMaritimo: m.reduce((sum: number, s: { precioFinal: number }) => sum + s.precioFinal, 0),
        })
      } catch {
        /* auth redirect handled by apiFetch */
      }
    }
    loadStats()
  }, [])

  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const cards = [
    { title: 'Clientes', value: stats.clientes, icon: Users, color: 'bg-primary/10 text-primary' },
    { title: 'Tipos de Producto', value: stats.productos, icon: Package, color: 'bg-accent/10 text-accent' },
    { title: 'Bodegas', value: stats.bodegas, icon: Warehouse, color: 'bg-chart-3/10 text-chart-3' },
    { title: 'Puertos', value: stats.puertos, icon: Anchor, color: 'bg-chart-4/10 text-chart-4' },
    { title: 'Envios Terrestres', value: stats.enviosTerrestres, icon: Truck, color: 'bg-primary/10 text-primary' },
    { title: 'Envios Maritimos', value: stats.enviosMaritimos, icon: Ship, color: 'bg-accent/10 text-accent' },
  ]

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general del sistema de logistica</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(card => (
          <Card key={card.title} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <div className={`rounded-lg p-2 ${card.color}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ingresos Terrestres</CardTitle>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalTerrestre)}</div>
            <p className="mt-1 flex items-center gap-1 text-xs text-accent">
              <TrendingUp className="h-3 w-3" />
              {'Total de envios terrestres con descuentos aplicados'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ingresos Maritimos</CardTitle>
            <div className="rounded-lg bg-accent/10 p-2 text-accent">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalMaritimo)}</div>
            <p className="mt-1 flex items-center gap-1 text-xs text-accent">
              <TrendingUp className="h-3 w-3" />
              {'Total de envios maritimos con descuentos aplicados'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex items-center gap-4 py-4">
          <div className="rounded-lg bg-primary/10 p-3">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">Reglas de Descuento Activas</p>
            <p className="text-sm text-muted-foreground">
              {'Terrestre: 5% descuento si cantidad > 10 unidades | Maritimo: 3% descuento si cantidad > 10 unidades'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
