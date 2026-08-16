import { FilaMovimiento } from './FilaMovimiento.tsx'
import { Estado } from './Estado.tsx'
import type { Movimiento } from '../lib/resumen.ts'

interface TablaProps {
  movimientos: Movimiento[]
  vacio?: string
  editable?: boolean
  onEliminar?: (id: number) => void
  eliminandoId?: number | null
  volverA?: string
}

export function TablaMovimientos({
  movimientos,
  vacio = 'Todavía no hay movimientos.',
  editable = false,
  onEliminar,
  eliminandoId = null,
  volverA,
}: TablaProps) {
  if (!movimientos.length) return <Estado tipo="vacio" mensaje={vacio} />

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
