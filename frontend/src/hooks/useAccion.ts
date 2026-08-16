import { useState } from 'react'

export function useAccion() {
  const [pendiente, setPendiente] = useState<number | boolean | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function ejecutar(fn: () => Promise<void>, id: number | boolean = true) {
    setError(null)
    setPendiente(id)
    try {
      await fn()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return false
    } finally {
      setPendiente(null)
    }
  }

  return { ejecutar, pendiente, error }
}
