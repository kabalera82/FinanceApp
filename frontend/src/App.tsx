import { Link, Route, Routes } from 'react-router-dom'

import { Layout } from './componentes/Layout.tsx'
import { Estado } from './componentes/Estado.tsx'
import Panel from './paginas/Panel.tsx'
import Movimientos from './paginas/Movimientos.tsx'
import NuevoMovimiento from './paginas/NuevoMovimiento.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Panel />} />
        <Route path="movimientos" element={<Movimientos />} />
        <Route path="movimientos/:id/editar" element={<NuevoMovimiento />} />
        <Route path="nuevo" element={<NuevoMovimiento />} />
        <Route
          path="*"
          element={
            <Estado
              tipo="vacio"
              mensaje="Esta página no existe."
              accion={
                <Link className="boton" to="/">
                  Volver al panel
                </Link>
              }
            />
          }
        />
      </Route>
    </Routes>
  )
}
