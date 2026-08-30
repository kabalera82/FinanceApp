import { useLocation, useSearchParams } from 'react-router-dom'

import { useDatos } from '../hooks/useDatos.ts'
import type { DatosHook } from '../hooks/useDatos.ts'
import { useAccion } from '../hooks/useAccion.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import type { Movimiento } from '../lib/resumen.ts'
import { TablaMovimientos } from '../componentes/TablaMovimientos.tsx'
import { Estado } from '../componentes/Estado.tsx'
import { enEuros, enMes } from '../lib/formato.ts'

// Página de listado de movimientos, con filtro por mes y acciones de editar/eliminar sobre cada fila.
export default function Movimientos() {
  // Obtenemos del hook de datos los movimientos, el estado de carga/error, las acciones y el resumen
  const { movimientos, cargando, error, cargar, eliminar, meses, resumen }: DatosHook = useDatos()
  // Controlamos la ejecución de la eliminación, con su propio estado de pendiente y error
  const { ejecutar, pendiente: eliminandoId, error: fallo } = useAccion()
  // Ubicación actual, usada para recordar a dónde volver tras editar un movimiento
  const ubicacion = useLocation()

  // Parámetros de la URL, de donde leemos y actualizamos el mes seleccionado en el filtro
  const [parametros, setParametros] = useSearchParams()
  const mes = parametros.get('mes') || ''
  // Calculamos el resumen de movimientos para el mes filtrado, o de todos si no hay filtro
  const datos = resumen(mes || null)

  // El tono de la cabecera es positivo o negativo según el ahorro, o neutro si no hay movimientos
  const tono = movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null
  useTitulo('Movimientos', tono)

  // Pide confirmación al usuario y, si acepta, ejecuta la eliminación del movimiento con ese id
  async function confirmarEliminacion(id: number) {
    const mov: Movimiento | undefined = movimientos.find((m) => m.id === id)
    if (!mov || !window.confirm(`¿Eliminar "${mov.descripcion}"?`)) return
    await ejecutar(() => eliminar(id), id)
  }

  // Mientras se cargan los movimientos, mostramos el estado de carga
  if (cargando) return <Estado tipo="cargando" mensaje="Cargando movimientos…" />
  if (error) {
    // Si la carga falló, mostramos el error con un botón para reintentar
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
        {/* Selector de mes: al cambiar, actualizamos el parámetro "mes" de la URL (o lo quitamos si se elige "Todos") */}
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

      {/* Tabla editable de movimientos filtrados, con el manejador de eliminación y la ruta de vuelta tras editar */}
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
