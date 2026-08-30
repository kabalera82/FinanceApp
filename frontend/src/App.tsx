import { Link, Route, Routes } from 'react-router-dom'

import { Layout } from './componentes/Layout.tsx'
import { Estado } from './componentes/Estado.tsx'
import Panel from './paginas/Panel.tsx'
import Movimientos from './paginas/Movimientos.tsx'
import NuevoMovimiento from './paginas/NuevoMovimiento.tsx'

// Componente raíz de la aplicación: define todas las rutas disponibles y qué página muestra cada una.
export default function App() {
  return (
    <Routes>
      {/* Envolvemos todas las rutas en el Layout común (cabecera y navegación) */}
      <Route element={<Layout />}>
        {/* Ruta principal: el panel de resumen */}
        <Route index element={<Panel />} />
        {/* Listado completo de movimientos */}
        <Route path="movimientos" element={<Movimientos />} />
        {/* Formulario de edición de un movimiento existente, identificado por su id */}
        <Route path="movimientos/:id/editar" element={<NuevoMovimiento />} />
        {/* Formulario para dar de alta un movimiento nuevo */}
        <Route path="nuevo" element={<NuevoMovimiento />} />
        <Route
          path="*"
          element={
            // Cualquier ruta no reconocida muestra un estado vacío con un enlace de vuelta al panel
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
