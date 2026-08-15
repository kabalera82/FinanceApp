import { NavLink } from 'react-router-dom';

const RUTAS = [
  { a: '/', texto: 'Panel', exacta: true },
  { a: '/movimientos', texto: 'Movimientos' },
  { a: '/nuevo', texto: 'Anotar' }
];

export function Nav() {
  return (
    <nav className="nav" aria-label="Principal">
      {RUTAS.map((ruta) => (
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
  );
}
