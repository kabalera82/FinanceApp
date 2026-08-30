import { NavLink } from 'react-router-dom'

// Listado de las rutas que forman la navegación principal, con su ruta, el texto a mostrar y si debe coincidir de forma exacta
const RUTAS = [
  { a: '/', texto: 'Panel', exacta: true },
  { a: '/movimientos', texto: 'Movimientos' },
  { a: '/nuevo', texto: 'Anotar' },
]

// Barra de navegación principal: recorre RUTAS y resalta el enlace correspondiente a la página activa.
export function Nav() {
  return (
    <nav className="nav" aria-label="Principal">
      {RUTAS.map((ruta) => (
        // Cada enlace marca la clase "activo" cuando react-router detecta que su ruta está seleccionada
        <NavLink
          key={ruta.a}
          to={ruta.a}
          end={ruta.exacta}
          className={({ isActive }) => `nav__enlace ${isActive ? 'nav__enlace--activo' : ''}`}
        >
          {ruta.texto}
        </NavLink>
      ))}
    </nav>
  )
}
