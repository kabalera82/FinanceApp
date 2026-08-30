// Base de las URLs de la API: usamos la variable de entorno de Vite si existe, si no caemos en '/api'.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api'

// Hace una petición HTTP genérica al backend; recibe la ruta relativa y las opciones de fetch, y devuelve los datos ya tipados.
async function pedir<T = unknown>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  // Separamos las cabeceras propias del resto de opciones para poder fusionarlas con las por defecto
  const { headers, ...resto } = opciones

  // Lanzamos la petición contra la URL completa, combinando la cabecera de JSON con las que nos hayan pasado
  const respuesta = await fetch(`${BASE}${ruta}`, {
    headers: { 'Content-Type': 'application/json', ...headers },
    ...resto,
  })

  // Si la respuesta no trae contenido (204) no intentamos parsear JSON; si falla el parseo, devolvemos null
  const datos: T | null =
    respuesta.status === 204 ? null : ((await respuesta.json().catch(() => null)) as T | null)

  // Si el servidor respondió con un error, construimos un mensaje a partir del cuerpo o del código de estado y lo lanzamos
  if (!respuesta.ok) {
    const msg =
      datos && typeof datos === 'object' && 'error' in datos
        ? (datos as { error: string }).error
        : undefined
    throw new Error(msg || `Error ${respuesta.status}`)
  }

  // Devolvemos los datos ya interpretados a quien haya llamado a la función
  return datos as T
}

import type { Movimiento } from '../lib/resumen.ts'

// Forma mínima de una categoría tal como la devuelve el backend
interface Categoria {
  nombre: string
}

// Pedimos al backend el listado completo de movimientos
export const obtenerMovimientos = () => pedir<Movimiento[]>('/movimientos')

// Pedimos al backend el listado de categorías disponibles
export const obtenerCategorias = () => pedir<Categoria[]>('/categorias')

// Enviamos un movimiento nuevo al backend para que lo cree
export const crearMovimiento = (movimiento: Record<string, unknown>) =>
  pedir('/movimientos', { method: 'POST', body: JSON.stringify(movimiento) })

// Enviamos los datos actualizados de un movimiento existente, identificado por su id
export const actualizarMovimiento = (id: number, movimiento: Record<string, unknown>) =>
  pedir(`/movimientos/${id}`, { method: 'PUT', body: JSON.stringify(movimiento) })

// Pedimos al backend que elimine el movimiento con ese id
export const eliminarMovimiento = (id: number) => pedir(`/movimientos/${id}`, { method: 'DELETE' })
