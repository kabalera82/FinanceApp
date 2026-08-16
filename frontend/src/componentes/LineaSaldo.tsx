import { enEuros } from '../lib/formato.ts'
import type { Movimiento } from '../lib/resumen.ts'

const COLORES: Record<string, string> = {
  positivo: 'var(--ingreso)',
  negativo: 'var(--gasto)',
}

interface LineaSaldoProps {
  movimientos: Movimiento[]
  tono?: string | null
}

export function LineaSaldo({ movimientos, tono }: LineaSaldoProps) {
  if (movimientos.length < 2) return null

  const ANCHO = 100
  const ALTO = 34

  const saldos = movimientos.map((m) => m.balance)
  const maximo = Math.max(...saldos, 0)
  const minimo = Math.min(...saldos, 0)
  const rango = maximo - minimo || 1

  function posY(saldo: number) {
    return ALTO - ((saldo - minimo) / rango) * ALTO
  }

  function posX(i: number) {
    return (i / (saldos.length - 1)) * ANCHO
  }

  let camino = `M 0 ${posY(saldos[0]).toFixed(2)}`
  for (let i = 1; i < saldos.length; i++) {
    camino += ` L ${posX(i).toFixed(2)} ${posY(saldos[i - 1]).toFixed(2)}`
    camino += ` L ${posX(i).toFixed(2)} ${posY(saldos[i]).toFixed(2)}`
  }

  const saldoFinal = saldos[saldos.length - 1]
  const lineaCero = posY(0)
  const color = tono ? COLORES[tono] : undefined

  return (
    <figure className="linea">
      <figcaption className="linea__pie">
        Saldo acumulado
        <strong className="linea__cifra" style={color ? { color } : undefined}>
          {enEuros(saldoFinal)}
        </strong>
      </figcaption>

      <svg
        className="linea__svg"
        viewBox={`0 -2 ${ANCHO} ${ALTO + 4}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Evolución del saldo hasta ${enEuros(saldoFinal)}`}
      >
        <line className="linea__cero" x1="0" x2={ANCHO} y1={lineaCero} y2={lineaCero} />
        <path className="linea__trazo" d={camino} style={color ? { stroke: color } : undefined} />
      </svg>
    </figure>
  )
}
