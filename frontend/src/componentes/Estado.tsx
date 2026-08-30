import type { ReactNode } from 'react'

// Props del componente de estado: el tipo determina el estilo (vacio, error, cargando…), el mensaje a mostrar y una acción opcional
interface EstadoProps {
  tipo: string
  mensaje: string
  accion?: ReactNode
}

// Muestra un mensaje de estado (carga, error, vacío…) con una acción opcional; recibe el tipo de estado, el mensaje y esa acción.
export function Estado({ tipo, mensaje, accion }: EstadoProps) {
  return (
    // El rol de accesibilidad es "alert" si es un error, y "status" para el resto de estados
    <div className={`estado estado--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {tipo === 'cargando' && <span className="estado__pulso" aria-hidden="true" />}
      <p>{mensaje}</p>
      {accion}
    </div>
  )
}
