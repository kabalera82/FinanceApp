import { Outlet } from 'react-router-dom';
import { Nav } from './Nav.jsx';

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
        <Outlet />
      </main>
    </div>
  );
}
