import { useEffect } from 'react'

// Nombre de la aplicación, usado como sufijo del título de pestaña
const NOMBRE_APP = 'Cuentas de casa'
// Colores de fondo de la cabecera según el tono positivo o negativo
const COLORES: Record<string, string> = { positivo: '#2f6b4f', negativo: '#a33b2a' }

// Hook que ajusta el título de la pestaña y el color de la cabecera; recibe el título de la página y un tono opcional.
export function useTitulo(titulo: string, tono?: string | null) {
  useEffect(() => {
    // Al montar o cambiar el título, actualizamos el título del documento con el nombre de la app como sufijo
    document.title = `${titulo} — ${NOMBRE_APP}`
    return () => {
      // Al desmontar, restauramos el título genérico de la aplicación
      document.title = NOMBRE_APP
    }
  }, [titulo])

  useEffect(() => {
    // Buscamos el elemento de la cabecera en el DOM; si no existe, no hacemos nada
    const cabecera = document.querySelector<HTMLElement>('.cabecera')
    if (!cabecera) return

    // Elegimos el color correspondiente al tono recibido, si lo hay
    const color = tono ? COLORES[tono] : undefined
    if (color) {
      // Aplicamos el color de fondo a la cabecera
      cabecera.style.background = color
    } else {
      // Sin tono, dejamos que la cabecera use su color por defecto
      cabecera.style.background = ''
    }
    return () => {
      // Al desmontar o cambiar de tono, restauramos el fondo por defecto de la cabecera
      cabecera.style.background = ''
    }
  }, [tono])
}
