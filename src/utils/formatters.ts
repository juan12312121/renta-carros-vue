/**
 * Formateador de fechas al formato español legible.
 * Ej: "2026-03-27" → "27 de marzo de 2026"
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Formateador de fechas corto.
 * Ej: "2026-03-27" → "27/03/2026"
 */
export function formatDateShort(dateStr: string): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES')
}

/**
 * Formateador de moneda.
 * Ej: 900 → "$900.00"
 */
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return `$${num.toFixed(2)}`
}

/**
 * Clase CSS para el estado de una renta/factura.
 */
export function getRentalStatusClass(status: string): string {
  const map: Record<string, string> = {
    pendiente: 'status-pending',
    confirmado: 'status-active',
    en_progreso: 'status-progress',
    completado: 'status-done',
    cancelado: 'status-cancelled',
    pagado: 'status-done',
  }
  return map[status] || ''
}

/**
 * Clase CSS para el estado de un vehículo.
 */
export function getVehicleStatusClass(estado: string): string {
  const map: Record<string, string> = {
    disponible: 'status-success',
    ocupado: 'status-info',
    mantenimiento: 'status-danger',
    reservado: 'status-warning',
  }
  return map[estado] || 'status-neutral'
}

/**
 * Capitalizar la primera letra de un string
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}
