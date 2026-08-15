import { createContext, useCallback, useEffect, useState } from 'react'

import {
  actualizarMovimiento,
  crearMovimiento,
  eliminarMovimiento,
  obtenerCategorias,
  obtenerMovimientos,
} from '../api/finanzas.js'

export const MovimientosContext = createContext(null)

export function MovimientosProvider({ children }) {
  const [movimientos, setMovimientos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const cargar = useCallback(async (silenciosa = false) => {
    if (!silenciosa) setCargando(true)
    setError(null)

    try {
      const [movs, cats] = await Promise.all([obtenerMovimientos(), obtenerCategorias()])
      setMovimientos(movs)
      setCategorias(cats)
    } catch (e) {
      setError(e.message)
    } finally {
      if (!silenciosa) setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function anadir(datos) {
    await crearMovimiento(datos)
    await cargar(true)
  }

  async function actualizar(id, datos) {
    await actualizarMovimiento(id, datos)
    await cargar(true)
  }

  async function eliminar(id) {
    await eliminarMovimiento(id)
    await cargar(true)
  }

  return (
    <MovimientosContext.Provider
      value={{ movimientos, categorias, cargando, error, cargar, anadir, actualizar, eliminar }}
    >
      {children}
    </MovimientosContext.Provider>
  )
}
