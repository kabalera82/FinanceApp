import { useContext } from 'react'

import { MovimientosContext } from '../contexto/MovimientosContext.tsx'
import { calcularResumen } from '../lib/resumen.ts'

export function useDatos() {
  const ctx = useContext(MovimientosContext)
  if (!ctx) throw new Error('useDatos debe usarse dentro de <MovimientosProvider>')

  const { movimientos } = ctx
  const meses = [...new Set(movimientos.map((m) => m.mes))].sort().reverse()

  function resumen(mes: string | null = null) {
    return calcularResumen(movimientos, mes)
  }

  return { ...ctx, meses, resumen }
}
