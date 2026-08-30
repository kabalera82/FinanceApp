import { enEuros } from '../lib/formato.ts'
import type { Movimiento } from '../lib/resumen.ts'

// Color de la línea y de la cifra final según el tono recibido (positivo o negativo)
const COLORES: Record<string, string> = {
  positivo: 'var(--ingreso)',
  negativo: 'var(--gasto)',
}

// Props del gráfico de saldo: la lista de movimientos a dibujar y un tono opcional que determina el color
interface LineaSaldoProps {
  movimientos: Movimiento[]
  tono?: string | null
}

// Dibuja un pequeño gráfico de línea con la evolución del saldo acumulado a partir de los movimientos recibidos.
export function LineaSaldo({ movimientos, tono }: LineaSaldoProps) {
  // Con menos de dos puntos no hay línea que trazar, así que no renderizamos nada
  if (movimientos.length < 2) return null

  // Dimensiones del lienzo SVG en el que dibujamos la línea
  const ANCHO = 100
  const ALTO = 34

  // Extraemos la serie de saldos acumulados de cada movimiento
  const saldos = movimientos.map((m) => m.balance)
  // Calculamos el máximo y el mínimo (incluyendo el cero) para fijar el rango vertical del gráfico
  const maximo = Math.max(...saldos, 0)
  const minimo = Math.min(...saldos, 0)
  // El rango es la diferencia entre máximo y mínimo; usamos 1 como mínimo para evitar dividir entre cero
  const rango = maximo - minimo || 1

  // Convierte un saldo en la coordenada Y correspondiente dentro del lienzo, invertida porque el eje Y de SVG crece hacia abajo
  function posY(saldo: number) {
    return ALTO - ((saldo - minimo) / rango) * ALTO
  }

  // Convierte el índice de un punto en su coordenada X, repartiendo los puntos a lo ancho del lienzo
  function posX(i: number) {
    return (i / (saldos.length - 1)) * ANCHO
  }

  // Construimos el trazado del path como una línea escalonada: primero el punto inicial
  let camino = `M 0 ${posY(saldos[0]).toFixed(2)}`
  // Para cada punto siguiente añadimos un tramo horizontal hasta su X y luego uno vertical hasta su Y, dando el efecto de escalera
  for (let i = 1; i < saldos.length; i++) {
    camino += ` L ${posX(i).toFixed(2)} ${posY(saldos[i - 1]).toFixed(2)}`
    camino += ` L ${posX(i).toFixed(2)} ${posY(saldos[i]).toFixed(2)}`
  }

  // El saldo final es el último de la serie, el que mostramos como cifra destacada
  const saldoFinal = saldos[saldos.length - 1]
  // Calculamos la posición Y de la línea de referencia en el cero
  const lineaCero = posY(0)
  // Elegimos el color según el tono recibido, si lo hay
  const color = tono ? COLORES[tono] : undefined

  return (
    <figure className="linea">
      <figcaption className="linea__pie">
        Saldo acumulado
        <strong className="linea__cifra" style={color ? { color } : undefined}>
          {enEuros(saldoFinal)}
        </strong>
      </figcaption>

      {/* Lienzo SVG con el viewBox ajustado al rango de valores y una etiqueta accesible con el saldo final */}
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
