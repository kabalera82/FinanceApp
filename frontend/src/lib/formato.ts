const EUROS = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const MESES = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const enEuros = (numero: number) => EUROS.format(numero || 0)

export const enDia = (fecha: string) =>
  new Date(`${fecha}T00:00:00Z`).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })

export const enMes = (mes: string) => MESES.format(new Date(`${mes}-01T00:00:00Z`))
