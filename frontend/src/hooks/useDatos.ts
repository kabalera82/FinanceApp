import { useContext } from 'react'

import { MovimientosContext } from '../contexto/MovimientosContext.tsx'
import type { MovimientosState } from '../contexto/MovimientosContext.tsx'
import { calcularResumen } from '../lib/resumen.ts'
import type { Movimiento, Resumen } from '../lib/resumen.ts'

// Estado del contexto de movimientos ampliado con la lista de meses disponibles y la función de resumen
export interface DatosHook extends MovimientosState {
  meses: string[]
  resumen: (mes?: string | null) => Resumen
}

// Hook que da acceso al estado de movimientos del contexto, junto con los meses disponibles y una función para calcular el resumen.
export function useDatos(): DatosHook {
  // Leemos el contexto de movimientos; si no existe, es que el hook se usó fuera del proveedor
  const ctx = useContext(MovimientosContext)
  if (!ctx) throw new Error('useDatos debe usarse dentro de <MovimientosProvider>')

  // Extraemos los movimientos del contexto para calcular los meses disponibles
  const { movimientos } = ctx
  // Obtenemos los meses únicos presentes en los movimientos, ordenados de más reciente a más antiguo
  const meses = Array.from(new Set(movimientos.map((m: Movimiento) => m.mes)))
    .sort()
    .reverse()

  // Calcula el resumen de los movimientos, opcionalmente filtrado por un mes concreto
  function resumen(mes: string | null = null) {
    return calcularResumen(movimientos, mes)
  }

  // Devolvemos todo el estado del contexto más los meses y la función de resumen
  return { ...ctx, meses, resumen }
}
