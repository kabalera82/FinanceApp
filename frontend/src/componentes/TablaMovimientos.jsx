import { FilaMovimiento } from './FilaMovimiento.jsx';
import { Estado } from './Estado.jsx';

export function TablaMovimientos({
  movimientos,
  vacio = 'Todavía no hay movimientos.',
  editable = false,
  onEliminar,
  eliminandoId = null,
  volverA
}) {
  if (!movimientos.length) return <Estado tipo="vacio" mensaje={vacio} />;

  // Más reciente primero, sin mutar el array del contexto
  const ordenados = [...movimientos].reverse();

  return (
    <table className="tabla">
      <thead>
        <tr>
          <th scope="col">Fecha</th>
          <th scope="col">Concepto</th>
          <th scope="col">Importe</th>
          <th scope="col">Saldo</th>
          {editable && <th scope="col">Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {ordenados.map((m) => (
          <FilaMovimiento
            key={m.id}
            movimiento={m}
            editable={editable}
            onEliminar={onEliminar}
            eliminando={eliminandoId === m.id}
            volverA={volverA}
          />
        ))}
      </tbody>
    </table>
  );
}
