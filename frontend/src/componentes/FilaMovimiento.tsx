import { Link } from 'react-router-dom'

import { enDia, enEuros } from '../lib/formato.ts'
import type { Movimiento } from '../lib/resumen.ts'

// Props de la fila: el movimiento a mostrar, si es editable (muestra acciones), el manejador de eliminar, si está eliminándose y a dónde volver tras editar
interface FilaProps {
  movimiento: Movimiento
  editable?: boolean
  onEliminar?: (id: number) => void
  eliminando?: boolean
  volverA?: string
}

// Renderiza una fila de la tabla de movimientos, con sus datos y, si es editable, los botones de editar y eliminar.
export function FilaMovimiento({
  movimiento,
  editable,
  onEliminar,
  eliminando,
  volverA,
}: FilaProps) {
  // Desestructuramos los campos del movimiento que vamos a mostrar
  const { id, fecha, descripcion, categoria, ingresos, gastos, balance } = movimiento
  // Consideramos que es un ingreso cuando el importe de ingresos es positivo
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
      {/* Mostramos el importe con signo y color según sea ingreso o gasto */}
      <td data-etiqueta="Importe" className={`cifra ${esIngreso ? 'positivo' : 'negativo'}`}>
        {esIngreso ? '+' : '−'} {enEuros(esIngreso ? ingresos : gastos)}
      </td>
      <td data-etiqueta="Saldo" className="cifra saldo">
        {enEuros(balance)}
      </td>
      {editable && (
        // Solo mostramos las acciones de editar/eliminar cuando la tabla es editable
        <td data-etiqueta="Acciones">
          <div className="fila__acciones">
            {/* Enlace a la pantalla de edición de este movimiento, recordando a dónde volver */}
            <Link
              className="boton boton--compacto"
              to={`/movimientos/${id}/editar`}
              state={{ volverA }}
              aria-label={`Editar ${descripcion}`}
            >
              Editar
            </Link>
            {/* Botón de eliminar: se deshabilita mientras la eliminación está en curso y delega en onEliminar */}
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
