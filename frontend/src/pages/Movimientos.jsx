import { useLocation, useSearchParams } from 'react-router-dom';
import { useDatos } from '../hooks/useDatos.js';
import { useAccion } from '../hooks/useAccion.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { TablaMovimientos } from '../componentes/TablaMovimientos.jsx';
import { Estado } from '../componentes/Estado.jsx';
import { enEuros, enMes } from '../componentes/formato.js';

export default function Movimientos() {
  const { movimientos, cargando, error, cargar, eliminar, meses, resumen } = useDatos();
  const { ejecutar, pendiente: eliminandoId, error: fallo } = useAccion();
  const ubicacion = useLocation();

  const [parametros, setParametros] = useSearchParams();
  const mes = parametros.get('mes') || '';
  const datos = resumen(mes || null);

  useDocumentTitle('Movimientos', movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null);

  async function confirmarEliminacion(id) {
    const mov = movimientos.find((m) => m.id === id);
    if (!mov || !window.confirm(`¿Eliminar "${mov.descripcion}"?`)) return;
    await ejecutar(() => eliminar(id), id);
  }

  if (cargando) return <Estado tipo="cargando" mensaje="Cargando movimientos…" />;
  if (error) {
    return (
      <Estado
        tipo="error"
        mensaje={error}
        accion={
          <button className="boton" onClick={() => cargar()} type="button">
            Reintentar
          </button>
        }
      />
    );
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
          {datos.movimientos.length}{' '}
          {datos.movimientos.length === 1 ? 'apunte' : 'apuntes'} ·{' '}
          {enEuros(datos.ingresos)} entran ·{' '}
          {enEuros(datos.gastos)} salen
        </p>
      </div>

      {fallo && <Estado tipo="error" mensaje={fallo} />}

      <TablaMovimientos
        movimientos={datos.movimientos}
        vacio={mes ? 'No hay movimientos en este mes.' : 'Todavía no hay movimientos.'}
        editable
        onEliminar={confirmarEliminacion}
        eliminandoId={eliminandoId}
        volverA={`${ubicacion.pathname}${ubicacion.search}`}
      />
    </>
  );
}
