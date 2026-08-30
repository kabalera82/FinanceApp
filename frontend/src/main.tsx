import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import { MovimientosProvider } from './contexto/MovimientosContext.tsx'
import App from './App.tsx'
import './estilos.css'

// Montamos la aplicación en el elemento con id "root", envolviéndola en modo estricto, el enrutador y el proveedor de movimientos.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MovimientosProvider>
        <App />
      </MovimientosProvider>
    </BrowserRouter>
  </StrictMode>,
)
