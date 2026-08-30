import { enEuros } from '../lib/formato.ts'

// Props de la tarjeta: la etiqueta descriptiva, el importe a mostrar, el tono de color y una nota opcional
interface TarjetaProps {
  etiqueta: string
  importe: number
  tono?: string
  nota?: string
}

// Tarjeta resumen que muestra una etiqueta, un importe formateado en euros con un color según el tono, y una nota opcional.
export function Tarjeta({ etiqueta, importe, tono = 'neutro', nota }: TarjetaProps) {
  return (
    <article className="tarjeta">
      <h3 className="tarjeta__etiqueta">{etiqueta}</h3>
      <p className={`tarjeta__cifra tarjeta__cifra--${tono}`}>{enEuros(importe)}</p>
      {nota && <p className="tarjeta__nota">{nota}</p>}
    </article>
  )
}
