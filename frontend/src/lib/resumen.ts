export interface Movimiento {
  id: number
  fecha: string
  mes: string
  descripcion: string
  categoria: string
  ingresos: number
  gastos: number
  balance: number
}

export interface Resumen {
  movimientos: Movimiento[]
  ingresos: number
  gastos: number
  ahorro: number
  saldo: number
}

export function calcularResumen(movimientos: Movimiento[], mes: string | null): Resumen {
  const filtrados = mes ? movimientos.filter((m) => m.mes === mes) : movimientos

  let totalIngresos = 0
  let totalGastos = 0
  for (const m of filtrados) {
    totalIngresos += Math.round(m.ingresos * 100)
    totalGastos += Math.round(m.gastos * 100)
  }
  const ingresos = totalIngresos / 100
  const gastos = totalGastos / 100

  return {
    movimientos: filtrados,
    ingresos,
    gastos,
    ahorro: Math.round((ingresos - gastos) * 100) / 100,
    saldo: filtrados.length ? filtrados[filtrados.length - 1].balance : 0,
  }
}
