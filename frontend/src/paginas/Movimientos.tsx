import { useLocation, useSearchParams } from 'react-router-dom'

import { useDatos } from '../hooks/useDatos.ts'
import { useAccion } from '../hooks/useAccion.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import { TablaMovimientos } from '../componentes/TablaMovimientos.tsx'
import { Estado } from '../componentes/Estado.tsx'
import { enEuros, enMes } from '../lib/formato.ts'

export default function Movimientos() {
  const { movimientos, cargando, error, cargar, eliminar, meses, resumen } = useDatos()
  const { ejecutar, pendiente: eliminandoId, error: fallo } = useAccion()
  const ubicacion = useLocation()

  const [parametros, setParametros] = useSearchParams()
  const mes = parametros.get('mes') || ''
  const datos = resumen(mes || null)

  const tono = movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null
  useTitulo('Movimientos', tono)

  async function confirmarEliminacion(id: number) {
    const mov = movimientos.find((m) => m.id === id)
    if (!mov || !window.confirm(`¿Eliminar "${mov.descripcion}"?`)) return
    await ejecutar(() => eliminar(id), id)
  }

  if (cargando) return <Estado tipo="cargando" mensaje="Cargando movimientos…" />
  if (error) {
    return (
      <Estado
        tipo="error"
        mensaje={error}
        accion={
          <button className="boton" onClick={() => void cargar()} type="button">
            Reintentar
          </button>
        }
      />
    )
  }

  return (
    <>
      <div className="filtro">
        <label className="campo__etiqueta" htmlFor="mes">
          Mes
        </label>
        <select
          id="mes"
          className="campo__control"
          value={mes}
          onChange={(e) => setParametros(e.target.value ? { mes: e.target.value } : {})}
        >
          <option value="">Todos los meses</option>
          {meses.map((m) => (
            <option key={m} value={m}>
              {enMes(m)}
            </option>
          ))}
        </select>

        <p className="filtro__recuento">
          {datos.movimientos.length} {datos.movimientos.length === 1 ? 'apunte' : 'apuntes'} ·{' '}
          {enEuros(datos.ingresos)} entran · {enEuros(datos.gastos)} salen
        </p>
      </div>

      {fallo && <Estado tipo="error" mensaje={fallo} />}

      <TablaMovimientos
        movimientos={datos.movimientos}
        vacio={mes ? 'No hay movimientos en este mes.' : 'Todavía no hay movimientos.'}
        editable
        onEliminar={(id) => void confirmarEliminacion(id)}
        eliminandoId={eliminandoId as number | null}
        volverA={`${ubicacion.pathname}${ubicacion.search}`}
      />
    </>
  )
}
