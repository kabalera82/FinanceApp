import { Link } from 'react-router-dom'

import { enDia, enEuros } from '../lib/formato.ts'
import type { Movimiento } from '../lib/resumen.ts'

interface FilaProps {
  movimiento: Movimiento
  editable?: boolean
  onEliminar?: (id: number) => void
  eliminando?: boolean
  volverA?: string
}

export function FilaMovimiento({
  movimiento,
  editable,
  onEliminar,
  eliminando,
  volverA,
}: FilaProps) {
  const { id, fecha, descripcion, categoria, ingresos, gastos, balance } = movimiento
  const esIngreso = ingresos > 0

  return (
    <tr>
      <td data-etiqueta="Fecha" className="cifra">
        {enDia(fecha)}
      </td>
      <td data-etiqueta="Descripción">
        <span className="fila__descripcion">{descripcion}</span>
        <span className="fila__categoria">{categoria}</span>
      </td>
      <td data-etiqueta="Importe" className={`cifra ${esIngreso ? 'positivo' : 'negativo'}`}>
        {esIngreso ? '+' : '−'} {enEuros(esIngreso ? ingresos : gastos)}
      </td>
      <td data-etiqueta="Saldo" className="cifra saldo">
        {enEuros(balance)}
      </td>
      {editable && (
        <td data-etiqueta="Acciones">
          <div className="fila__acciones">
            <Link
              className="boton boton--compacto"
              to={`/movimientos/${id}/editar`}
              state={{ volverA }}
              aria-label={`Editar ${descripcion}`}
            >
              Editar
            </Link>
            <button
              className="boton boton--compacto boton--peligro"
              type="button"
              disabled={eliminando}
              onClick={() => onEliminar?.(id)}
              aria-label={`Eliminar ${descripcion}`}
            >
              {eliminando ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </td>
      )}
    </tr>
  )
}
