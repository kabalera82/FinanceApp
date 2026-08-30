// Formateador reutilizable de cifras en euros con el estándar español
const EUROS = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
// Formateador reutilizable de mes y año en español
const MESES = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' })

// Formatea un número como importe en euros; si no llega número, lo trata como cero
export const enEuros = (numero: number) => EUROS.format(numero || 0)

// Formatea una fecha en formato AAAA-MM-DD como día y mes abreviado, interpretándola en UTC para evitar desfases horarios
export const enDia = (fecha: string) =>
  new Date(`${fecha}T00:00:00Z`).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })

// Formatea un mes en formato AAAA-MM como su nombre completo y el año
export const enMes = (mes: string) => MESES.format(new Date(`${mes}-01T00:00:00Z`))
