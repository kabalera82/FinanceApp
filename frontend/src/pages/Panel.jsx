import { Link } from 'react-router-dom';
import { useDatos } from '../hooks/useDatos.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { Tarjeta } from '../componentes/Tarjeta.jsx';
import { LineaSaldo } from '../componentes/LineaSaldo.jsx';
import { TablaMovimientos } from '../componentes/TablaMovimientos.jsx';
import { Estado } from '../componentes/Estado.jsx';
import { enMes } from '../componentes/formato.js';

export default function Panel() {
  const { movimientos, cargando, error, cargar, meses, resumen } = useDatos();
  const mesActual = meses[0] || null;
  const datos = resumen(mesActual);

  const tono = movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null;
  useDocumentTitle('Panel', tono);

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

  if (!movimientos.length) {
    return (
      <Estado
        tipo="vacio"
        mensaje="Aún no hay nada anotado."
        accion={
          <Link className="boton" to="/nuevo">
            Anotar el primer movimiento
          </Link>
        }
      />
    );
  }

  return (
    <>
      <LineaSaldo movimientos={movimientos} tono={tono} />

      <h2 className="titulo-seccion">{enMes(mesActual)}</h2>

      <div className="rejilla">
        <Tarjeta etiqueta="Ingresos" importe={datos.ingresos} tono="positivo" />
        <Tarjeta etiqueta="Gastos" importe={datos.gastos} tono="negativo" />
        <Tarjeta
          etiqueta="Diferencia"
          importe={datos.ahorro}
          tono={datos.ahorro >= 0 ? 'positivo' : 'negativo'}
          nota={datos.ahorro >= 0 ? 'Queda margen' : 'Se gasta más de lo que entra'}
        />
      </div>

      <h2 className="titulo-seccion">Últimos apuntes</h2>
      <TablaMovimientos movimientos={datos.movimientos.slice(-5)} />

      <Link className="enlace-mas" to="/movimientos">
        Ver todos los movimientos
      </Link>
    </>
  );
}
