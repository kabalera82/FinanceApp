import { useState } from 'react';

export function useAccion() {
  const [pendiente, setPendiente] = useState(null);
  const [error, setError] = useState(null);

  async function ejecutar(fn, id = true) {
    setError(null);
    setPendiente(id);
    try {
      await fn();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setPendiente(null);
    }
  }

  return { ejecutar, pendiente, error };
}
