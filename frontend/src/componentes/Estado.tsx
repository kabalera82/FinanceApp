import type { ReactNode } from 'react'

interface EstadoProps {
  tipo: string
  mensaje: string
  accion?: ReactNode
}

export function Estado({ tipo, mensaje, accion }: EstadoProps) {
  return (
    <div className={`estado estado--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {tipo === 'cargando' && <span className="estado__pulso" aria-hidden="true" />}
      <p>{mensaje}</p>
      {accion}
    </div>
  )
}
