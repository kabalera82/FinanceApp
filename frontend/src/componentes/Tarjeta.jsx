import { enEuros } from './formato.js';

export function Tarjeta({ etiqueta, importe, tono = 'neutro', nota }) {
  return (
    <article className="tarjeta">
      <h3 className="tarjeta__etiqueta">{etiqueta}</h3>
      <p className={`tarjeta__cifra tarjeta__cifra--${tono}`}>{enEuros(importe)}</p>
      {nota && <p className="tarjeta__nota">{nota}</p>}
    </article>
  );
}
