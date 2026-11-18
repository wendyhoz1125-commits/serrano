/* Datos de ejemplo de las estadísticas de una publicación (se reemplazan por la API real).
   Se generan a partir de los totales de la publicación para que cuadren: la suma de las vistas
   por día es el total de vistas. "Hoy" es el 8 de noviembre de 2026. */
import type { Publicacion } from "@/lib/ofertas"

export type Dia = { fecha: string; vistas: number; semana: number }

const NOMBRES_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

/** Posición en la semana (lunes = 0) del día `d` de noviembre de 2026; octubre cuenta como d ≤ 0. */
const semanaDe = (d: number) => (((d + 5) % 7) + 7) % 7

/** Generador pseudoaleatorio fijo según el texto: así el ejemplo no cambia entre cargas. */
function semilla(texto: string) {
  let h = 2166136261
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Día de noviembre en que salió en línea ("En línea desde el 2 de nov." → 2; "20 de oct" → -10). */
function diaDePublicacion(texto: string) {
  const m = texto.match(/desde el (\d+) de (oct|nov)/)
  if (!m) return 2
  return m[2] === "oct" ? Number(m[1]) - 31 : Number(m[1])
}

function fechaCorta(d: number) {
  return d <= 0 ? `${d + 31} oct.` : `${d} nov.`
}

export type Estadisticas = {
  dias: Dia[]
  vistas: number
  unicos: number
  visitas: {
    solicitadas: number
    confirmadas: number
    realizadas: number
    canceladas: number
  }
  ofertas: number
  conversion: number
  origen: [string, number][]
  dispositivo: [string, number][]
  porSemana: [string, number][]
  ofertasVsPrecio: { quien: string; monto: number; pct: number }[]
}

export function estadisticas(p: Publicacion): Estadisticas {
  const rnd = semilla(p.id)
  const hoy = 8
  const ini = diaDePublicacion(p.texto)
  const n = Math.max(1, hoy - ini + 1)
  const total = p.vistas ?? 0

  const pesos = Array.from({ length: n }, (_, k) => {
    const d = ini + k
    const lanzamiento = 1 + 1.6 * Math.exp(-k / 3)
    const finde = semanaDe(d) >= 5 ? 0.72 : 1
    return lanzamiento * finde * (0.75 + rnd() * 0.5)
  })
  const suma = pesos.reduce((a, b) => a + b, 0)
  const reparto = pesos.map((w) => Math.floor((w / suma) * total))
  reparto[n - 1] += total - reparto.reduce((a, b) => a + b, 0)
  const dias: Dia[] = reparto.map((v, k) => ({
    fecha: fechaCorta(ini + k),
    vistas: v,
    semana: semanaDe(ini + k),
  }))

  const porSemana = NOMBRES_SEMANA.map((s, i) => [
    s,
    dias.filter((d) => d.semana === i).reduce((a, d) => a + d.vistas, 0),
  ]) as [string, number][]

  const reparte = (total: number, partes: [string, number][]) => {
    const r = partes.map(
      ([k, f]) => [k, Math.round(total * f)] as [string, number]
    )
    r[0][1] += total - r.reduce((a, [, v]) => a + v, 0)
    return r
  }

  const solicitadas = p.visitas ?? 0
  const realizadas = Math.floor(solicitadas * 0.45)
  const canceladas = solicitadas >= 5 ? 1 : 0
  const confirmadas = solicitadas - realizadas - canceladas

  return {
    dias,
    vistas: total,
    unicos: Math.round(total * 0.62),
    visitas: { solicitadas, confirmadas, realizadas, canceladas },
    ofertas: p.ofertas.length,
    conversion: total ? (p.ofertas.length / total) * 100 : 0,
    origen: reparte(total, [
      ["Buscador de Serrano", 0.46],
      ["Mapa", 0.18],
      ["Enlace compartido", 0.14],
      ["Directo", 0.12],
      ["Redes sociales", 0.1],
    ]),
    dispositivo: reparte(total, [
      ["Celular", 0.68],
      ["Computador", 0.27],
      ["Tablet", 0.05],
    ]),
    porSemana,
    ofertasVsPrecio: p.ofertas.map((o) => ({
      quien: o.comprador,
      monto: o.monto,
      pct: (o.monto / o.precioRef) * 100,
    })),
  }
}
