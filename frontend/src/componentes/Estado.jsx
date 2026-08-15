export function Estado({ tipo, mensaje, accion }) {
  return (
    <div className={`estado estado--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {tipo === 'cargando' && <span className="estado__pulso" aria-hidden="true" />}
      <p>{mensaje}</p>
      {accion}
    </div>
  );
}
