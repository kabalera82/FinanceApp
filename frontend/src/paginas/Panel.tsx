import { Link } from 'react-router-dom'

import { useDatos } from '../hooks/useDatos.ts'
import type { DatosHook } from '../hooks/useDatos.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import { Tarjeta } from '../componentes/Tarjeta.tsx'
import { LineaSaldo } from '../componentes/LineaSaldo.tsx'
import { TablaMovimientos } from '../componentes/TablaMovimientos.tsx'
import { Estado } from '../componentes/Estado.tsx'
import { enMes } from '../lib/formato.ts'

// Página principal: resumen del mes más reciente con tarjetas, gráfico de saldo y los últimos apuntes.
export default function Panel() {
  // Obtenemos del hook de datos los movimientos, el estado de carga/error, los meses y el resumen
  const { movimientos, cargando, error, cargar, meses, resumen }: DatosHook = useDatos()
  // Tomamos como mes actual el más reciente de la lista de meses, o null si no hay ninguno
  const mesActual = meses[0] || null
  const datos = resumen(mesActual)

  // El tono de la cabecera es positivo o negativo según el ahorro, o neutro si no hay movimientos
  const tono = movimientos.length ? (datos.ahorro >= 0 ? 'positivo' : 'negativo') : null
  useTitulo('Panel', tono)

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

  if (!movimientos.length) {
    // Si todavía no hay ningún movimiento, invitamos a anotar el primero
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
      {/* Gráfico de evolución del saldo de todos los movimientos, coloreado según si el mes actual ahorra o no */}
      <LineaSaldo movimientos={movimientos} tono={datos.ahorro >= 0 ? 'positivo' : 'negativo'} />

      <h2 className="titulo-seccion">{enMes(mesActual!)}</h2>

      {/* Tarjetas resumen del mes actual: ingresos, gastos y la diferencia entre ambos con su nota correspondiente */}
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
      {/* Mostramos solo los cinco movimientos más recientes del mes filtrado */}
      <TablaMovimientos movimientos={datos.movimientos.slice(-5)} />

      <Link className="enlace-mas" to="/movimientos">
        Ver todos los movimientos
      </Link>
    </>
  )
}
