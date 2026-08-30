import { useState } from 'react'

// Hook que ejecuta una acción asíncrona controlando su estado de pendiente y su posible error.
export function useAccion() {
  // Identificador (número o booleano) de la acción en curso, o null si no hay ninguna pendiente
  const [pendiente, setPendiente] = useState<number | boolean | null>(null)
  // Mensaje del último error producido al ejecutar la acción
  const [error, setError] = useState<string | null>(null)

  // Ejecuta la función asíncrona recibida, marcando el id como pendiente y capturando cualquier error; devuelve si terminó con éxito.
  async function ejecutar(fn: () => Promise<void>, id: number | boolean = true) {
    // Limpiamos el error anterior y marcamos esta acción como pendiente
    setError(null)
    setPendiente(id)
    try {
      // Ejecutamos la acción recibida y esperamos a que termine
      await fn()
      return true
    } catch (e) {
      // Guardamos el mensaje de error, o su representación en texto si no es una instancia de Error
      setError(e instanceof Error ? e.message : String(e))
      return false
    } finally {
      // Al terminar, con éxito o con error, dejamos de marcar la acción como pendiente
      setPendiente(null)
    }
  }

  // Exponemos la función de ejecución junto con el estado de pendiente y de error
  return { ejecutar, pendiente, error }
}
