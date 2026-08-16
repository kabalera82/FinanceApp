import { enEuros } from '../lib/formato.ts'

interface TarjetaProps {
  etiqueta: string
  importe: number
  tono?: string
  nota?: string
}

export function Tarjeta({ etiqueta, importe, tono = 'neutro', nota }: TarjetaProps) {
  return (
    <article className="tarjeta">
      <h3 className="tarjeta__etiqueta">{etiqueta}</h3>
      <p className={`tarjeta__cifra tarjeta__cifra--${tono}`}>{enEuros(importe)}</p>
      {nota && <p className="tarjeta__nota">{nota}</p>}
    </article>
  )
}
