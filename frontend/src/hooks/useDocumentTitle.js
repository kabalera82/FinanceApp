import { useEffect } from 'react';

const NOMBRE_APP = 'Cuentas de casa';
const COLORES = { positivo: '#2f6b4f', negativo: '#a33b2a' };

export function useDocumentTitle(titulo, tono) {
  useEffect(() => {
    document.title = `${titulo} — ${NOMBRE_APP}`;
    return () => { document.title = NOMBRE_APP; };
  }, [titulo]);

  useEffect(() => {
    const cabecera = document.querySelector('.cabecera');
    if (!cabecera) return;

    const color = COLORES[tono];
    if (color) {
      cabecera.style.background = color;
    } else {
      cabecera.style.background = '';
    }
    return () => { cabecera.style.background = ''; };
  }, [tono]);
}
