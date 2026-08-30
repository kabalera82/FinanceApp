import { FilaMovimiento } from './FilaMovimiento.tsx'
import { Estado } from './Estado.tsx'
import type { Movimiento } from '../lib/resumen.ts'

// Props de la tabla: la lista de movimientos, el mensaje para cuando está vacía, si es editable, el manejador de eliminar, el id que se está eliminando y a dónde volver tras editar
interface TablaProps {
  movimientos: Movimiento[]
  vacio?: string
  editable?: boolean
  onEliminar?: (id: number) => void
  eliminandoId?: number | null
  volverA?: string
}

// Tabla de movimientos: muestra un estado vacío si no hay datos, o una fila por cada movimiento en orden más reciente primero.
export function TablaMovimientos({
  movimientos,
  vacio = 'Todavía no hay movimientos.',
  editable = false,
  onEliminar,
  eliminandoId = null,
  volverA,
}: TablaProps) {
  // Si no hay movimientos, mostramos el estado vacío en lugar de la tabla
  if (!movimientos.length) return <Estado tipo="vacio" mensaje={vacio} />

  // Invertimos el orden para mostrar primero los movimientos más recientes
  const ordenados = [...movimientos].reverse()

  return (
    <table className="tabla">
      <thead>
        <tr>
          <th scope="col">Fecha</th>
          <th scope="col">Concepto</th>
          <th scope="col">Importe</th>
          <th scope="col">Saldo</th>
          {editable && <th scope="col">Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {/* Renderizamos una FilaMovimiento por cada movimiento ordenado, pasándole el estado de eliminación de ese id */}
        {ordenados.map((m) => (
          <FilaMovimiento
            key={m.id}
            movimiento={m}
            editable={editable}
            onEliminar={onEliminar}
            eliminando={eliminandoId === m.id}
            volverA={volverA}
          />
        ))}
      </tbody>
    </table>
  )
}
