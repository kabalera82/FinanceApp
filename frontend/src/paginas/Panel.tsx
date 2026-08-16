import { Link } from 'react-router-dom'

import { useDatos } from '../hooks/useDatos.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import { Tarjeta } from '../componentes/Tarjeta.tsx'
import { LineaSaldo } from '../componentes/LineaSaldo.tsx'
import { TablaMovimientos } from '../componentes/TablaMovimientos.tsx'
import { Estado } from '../componentes/Estado.tsx'
import { enMes } from '../lib/formato.ts'

export default function Panel() {
  const { movimientos, cargando, error, cargar, meses, resumen } = useDatos()
  const mesActual = meses[0] || null
  const datos = resumen(mesActual)

  const tono = movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null
  useTitulo('Panel', tono)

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
    )
  }

  return (
    <>
      <LineaSaldo movimientos={movimientos} tono={datos.ahorro >= 0 ? 'positivo' : 'negativo'} />

      <h2 className="titulo-seccion">{enMes(mesActual!)}</h2>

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
  )
}
