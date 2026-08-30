import { Outlet } from 'react-router-dom'

import { Nav } from './Nav.tsx'

// Estructura común de todas las páginas: cabecera con marca y navegación, y el contenido de la ruta activa.
export function Layout() {
  return (
    <div className="app">
      <header className="cabecera">
        <p className="marca">
          Cuentas <span>de casa</span>
        </p>
        <Nav />
      </header>

      <main className="contenido">
        {/* Renderizamos aquí la página correspondiente a la ruta activa */}
        <Outlet />
      </main>
    </div>
  )
}
