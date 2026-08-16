const BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api'

async function pedir<T = unknown>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const { headers, ...resto } = opciones

  const respuesta = await fetch(`${BASE}${ruta}`, {
    headers: { 'Content-Type': 'application/json', ...headers },
    ...resto,
  })

  const datos: T | null =
    respuesta.status === 204 ? null : ((await respuesta.json().catch(() => null)) as T | null)

  if (!respuesta.ok) {
    const msg =
      datos && typeof datos === 'object' && 'error' in datos
        ? (datos as { error: string }).error
        : undefined
    throw new Error(msg || `Error ${respuesta.status}`)
  }

  return datos as T
}

import type { Movimiento } from '../lib/resumen.ts'

interface Categoria {
  nombre: string
}

export const obtenerMovimientos = () => pedir<Movimiento[]>('/movimientos')

export const obtenerCategorias = () => pedir<Categoria[]>('/categorias')

export const crearMovimiento = (movimiento: Record<string, unknown>) =>
  pedir('/movimientos', { method: 'POST', body: JSON.stringify(movimiento) })

export const actualizarMovimiento = (id: number, movimiento: Record<string, unknown>) =>
  pedir(`/movimientos/${id}`, { method: 'PUT', body: JSON.stringify(movimiento) })

export const eliminarMovimiento = (id: number) => pedir(`/movimientos/${id}`, { method: 'DELETE' })
