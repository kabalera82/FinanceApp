const BASE = import.meta.env.VITE_API_URL || '/api';

async function pedir(ruta, opciones = {}) {

  const respuesta = await fetch(`${BASE}${ruta}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones
  });

  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(datos?.error || `Error ${respuesta.status}`);
  }

  return datos;
}

export const obtenerMovimientos = () => pedir('/movimientos');

export const obtenerCategorias = () => pedir('/categorias');

export const crearMovimiento = (movimiento) => pedir('/movimientos', { 
  method: 'POST', body: JSON.stringify(movimiento) 
});

export const actualizarMovimiento = (id, movimiento) => pedir(`/movimientos/${id}`, { 
  method: 'PUT', body: JSON.stringify(movimiento) 
});

export const eliminarMovimiento = (id) => pedir(`/movimientos/${id}`, { 
  method: 'DELETE' 
});
