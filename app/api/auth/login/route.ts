import { NextResponse } from 'next/server'
import { authenticate } from '@/lib/data-store'

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json()
    if (!username || !password) {
      return NextResponse.json({ error: 'Username y password son requeridos' }, { status: 400 })
    }
    const token = authenticate(username, password)
    if (!token) {
      return NextResponse.json({ error: 'Credenciales invalidas' }, { status: 401 })
    }
    return NextResponse.json({ token, message: 'Login exitoso' })
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
