import { useContext } from 'react';
import { MovimientosContext } from '../contexto/MovimientosContext.jsx';
import { calcularResumen } from '../componentes/resumen.js';

export function useDatos() {
  const ctx = useContext(MovimientosContext);
  if (!ctx) throw new Error('useDatos debe usarse dentro de <MovimientosProvider>');

  const meses = [...new Set(ctx.movimientos.map((m) => m.mes))].sort().reverse();

  function resumen(mes = null) {
    return calcularResumen(ctx.movimientos, mes);
  }

  return { ...ctx, meses, resumen };
}
