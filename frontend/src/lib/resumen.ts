// Forma de un movimiento tal como lo maneja el frontend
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

// Forma del resumen calculado: los movimientos considerados y los totales de ingresos, gastos, ahorro y saldo
export interface Resumen {
  movimientos: Movimiento[]
  ingresos: number
  gastos: number
  ahorro: number
  saldo: number
}

// Calcula los totales de ingresos, gastos, ahorro y saldo a partir de una lista de movimientos, opcionalmente filtrada por mes.
export function calcularResumen(movimientos: Movimiento[], mes: string | null): Resumen {
  // Si se indica un mes, filtramos los movimientos de ese mes; si no, usamos todos
  const filtrados = mes ? movimientos.filter((m) => m.mes === mes) : movimientos

  // Acumulamos ingresos y gastos en céntimos (enteros) para evitar errores de redondeo con decimales
  let totalIngresos = 0
  let totalGastos = 0
  for (const m of filtrados) {
    totalIngresos += Math.round(m.ingresos * 100)
    totalGastos += Math.round(m.gastos * 100)
  }
  // Volvemos a convertir los totales de céntimos a euros
  const ingresos = totalIngresos / 100
  const gastos = totalGastos / 100

  // Devolvemos el resumen con los movimientos filtrados, los totales, el ahorro (diferencia redondeada) y el saldo del último movimiento
  return {
    movimientos: filtrados,
    ingresos,
    gastos,
    ahorro: Math.round((ingresos - gastos) * 100) / 100,
    saldo: filtrados.length ? filtrados[filtrados.length - 1].balance : 0,
  }
}
