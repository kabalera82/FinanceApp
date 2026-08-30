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

// Forma mínima de una categoría tal como la maneja el contexto
interface Categoria {
  nombre: string
}

// Forma del estado y las operaciones que el contexto expone al resto de la aplicación
export interface MovimientosState {
  movimientos: Movimiento[]
  categorias: Categoria[]
  cargando: boolean
  error: string | null
  cargar: (silenciosa?: boolean) => Promise<void>
  anadir: (datos: Record<string, unknown>) => Promise<void>
  actualizar: (id: number, datos: Record<string, unknown>) => Promise<void>
  eliminar: (id: number) => Promise<void>
}

// Contexto de React que distribuye el estado de movimientos a toda la aplicación; empieza sin valor hasta que el proveedor lo inicializa
export const MovimientosContext = createContext<MovimientosState | null>(null)

// Proveedor que centraliza la carga y las operaciones sobre movimientos y categorías; recibe los componentes hijos que tendrán acceso al contexto.
export function MovimientosProvider({ children }: { children: ReactNode }) {
  // Lista de movimientos cargados desde el backend
  const [movimientos, setMovimientos] = useState<Movimiento[]>([])
  // Lista de categorías disponibles
  const [categorias, setCategorias] = useState<Categoria[]>([])
  // Indica si hay una carga visible en curso (empieza en true porque cargamos al montar)
  const [cargando, setCargando] = useState(true)
  // Mensaje de error de la última carga, si lo hubo
  const [error, setError] = useState<string | null>(null)

  // Carga movimientos y categorías desde el backend; si es silenciosa no activa el indicador visible de carga, útil tras crear/editar/borrar.
  const cargar = useCallback(async (silenciosa = false) => {
    // Solo mostramos el estado de carga cuando no se pide silencio
    if (!silenciosa) setCargando(true)
    // Limpiamos cualquier error previo antes de reintentar
    setError(null)

    try {
      // Pedimos movimientos y categorías en paralelo para no encadenar esperas
      const [movs, cats] = await Promise.all([obtenerMovimientos(), obtenerCategorias()])
      setMovimientos(movs)
      setCategorias(cats)
    } catch (e) {
      // Guardamos el mensaje de error, o su representación en texto si no es una instancia de Error
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      // Cerramos el indicador de carga solo si lo habíamos abierto
      if (!silenciosa) setCargando(false)
    }
  }, [])

  useEffect(() => {
    // Disparamos la carga inicial de movimientos y categorías al montar el proveedor
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial async, no sincrónica
    void cargar()
  }, [cargar])

  // Crea un movimiento nuevo en el backend y recarga la lista en silencio para reflejar el cambio
  async function anadir(datos: Record<string, unknown>) {
    await crearMovimiento(datos)
    await cargar(true)
  }

  // Actualiza un movimiento existente identificado por su id y recarga la lista en silencio
  async function actualizar(id: number, datos: Record<string, unknown>) {
    await actualizarMovimiento(id, datos)
    await cargar(true)
  }

  // Elimina el movimiento con ese id y recarga la lista en silencio
  async function eliminar(id: number) {
    await eliminarMovimiento(id)
    await cargar(true)
  }

  // Empaquetamos el estado y las operaciones en un único objeto para exponerlo a través del contexto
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

  // Envolvemos a los hijos con el proveedor del contexto, dándoles acceso al estado y las operaciones
  return <MovimientosContext.Provider value={value}>{children}</MovimientosContext.Provider>
}
