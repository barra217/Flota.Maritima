import { NextResponse } from 'next/server'
import { validateToken } from '@/lib/data-store'

export function authMiddleware(req: Request): boolean {
  const authHeader = req.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false
  const token = authHeader.replace('Bearer ', '')
  return validateToken(token)
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: 'Token no valido o no proporcionado' }, { status: 401 })
}
