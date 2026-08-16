import { useEffect } from 'react'

const NOMBRE_APP = 'Cuentas de casa'
const COLORES: Record<string, string> = { positivo: '#2f6b4f', negativo: '#a33b2a' }

export function useTitulo(titulo: string, tono?: string | null) {
  useEffect(() => {
    document.title = `${titulo} — ${NOMBRE_APP}`
    return () => {
      document.title = NOMBRE_APP
    }
  }, [titulo])

  useEffect(() => {
    const cabecera = document.querySelector<HTMLElement>('.cabecera')
    if (!cabecera) return

    const color = tono ? COLORES[tono] : undefined
    if (color) {
      cabecera.style.background = color
    } else {
      cabecera.style.background = ''
    }
    return () => {
      cabecera.style.background = ''
    }
  }, [tono])
}
