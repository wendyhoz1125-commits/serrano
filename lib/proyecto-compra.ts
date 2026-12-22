/* Plan de pago de una unidad de proyecto (flujo 8). Valores de ejemplo: el plan lo configura cada proyecto. */
export const PLAN = {
  separacion: 0.02,
  cuotaInicial: 0.3,
  cuotas: 24,
}

export type Unidad = { nombre: string; precio: number }

export const claveUnidad = (id: string) => `serrano:unidad:${id}`

export function leerUnidad(id: string): Unidad | null {
  try {
    return JSON.parse(
      localStorage.getItem(claveUnidad(id)) ?? "null"
    ) as Unidad | null
  } catch {
    return null
  }
}

export function guardarUnidad(id: string, u: Unidad) {
  try {
    localStorage.setItem(claveUnidad(id), JSON.stringify(u))
  } catch {}
}

export function montos(precio: number) {
  const separacion = Math.round(precio * PLAN.separacion)
  const restoInicial = Math.round(precio * PLAN.cuotaInicial) - separacion
  return {
    separacion,
    cuota: Math.round(restoInicial / PLAN.cuotas),
    restoInicial,
    entrega: precio - Math.round(precio * PLAN.cuotaInicial),
  }
}

export type EstadoUnidad =
  | "Disponible"
  | "Separada"
  | "Contrato firmado"
  | "Al día"
  | "En mora"
  | "Costos validados"
  | "Entregada"
