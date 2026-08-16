import { createContext, useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import {
  actualizarMovimiento,
  crearMovimiento,
  eliminarMovimiento,
  obtenerCategorias,
  obtenerMovimientos,
} from '../api/finanzas.ts'
import type { Movimiento } from '../lib/resumen.ts'

interface Categoria {
  nombre: string
}

interface MovimientosState {
  movimientos: Movimiento[]
  categorias: Categoria[]
  cargando: boolean
  error: string | null
  cargar: (silenciosa?: boolean) => Promise<void>
  anadir: (datos: Record<string, unknown>) => Promise<void>
  actualizar: (id: number, datos: Record<string, unknown>) => Promise<void>
  eliminar: (id: number) => Promise<void>
}

export const MovimientosContext = createContext<MovimientosState | null>(null)

export function MovimientosProvider({ children }: { children: ReactNode }) {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async (silenciosa = false) => {
    if (!silenciosa) setCargando(true)
    setError(null)

    try {
      const [movs, cats] = await Promise.all([obtenerMovimientos(), obtenerCategorias()])
      setMovimientos(movs)
      setCategorias(cats)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      if (!silenciosa) setCargando(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial async, no sincrónica
    void cargar()
  }, [cargar])

  async function anadir(datos: Record<string, unknown>) {
    await crearMovimiento(datos)
    await cargar(true)
  }

  async function actualizar(id: number, datos: Record<string, unknown>) {
    await actualizarMovimiento(id, datos)
    await cargar(true)
  }

  async function eliminar(id: number) {
    await eliminarMovimiento(id)
    await cargar(true)
  }

  const value: MovimientosState = {
    movimientos,
    categorias,
    cargando,
    error,
    cargar,
    anadir,
    actualizar,
    eliminar,
  }

  return <MovimientosContext.Provider value={value}>{children}</MovimientosContext.Provider>
}
