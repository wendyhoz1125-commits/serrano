/* Reglas del flujo 2 (publicar) de docs/flujos-plataforma.md.
   Demostración: la validación de documentos y la búsqueda de matrículas se simulan en el navegador;
   se reemplazan por la IA y el servidor cuando existan. */

import { IVA } from "@/lib/gastos"

export { IVA }
/** El contrato de corretaje dura 6 meses. */
export const MESES_CONTRATO = 6

/** Matrículas que ya tienen un anuncio activo (ejemplo). */
const PUBLICADAS = ["300-123456", "50n-20456789", "01-1234567"]

const limpia = (m: string) => m.trim().toLowerCase().replace(/\s+/g, "")

export const matriculaPublicada = (m: string) => PUBLICADAS.includes(limpia(m))

/** Comisión de Serrano: la mínima por tipo de cuenta (o la mayor que ofrezca el cliente), más IVA aparte. */
export function comision(precio: number, porcentaje: number) {
  const base = Math.round(precio * porcentaje)
  const iva = Math.round(base * IVA)
  return { base, iva, total: base + iva }
}

/* ---- Zona y precio de referencia: los entrega el servidor según la ubicación ---- */

export type Zona = "urbano" | "rural"

/** Demostración: es rural si el barrio o la dirección lo dicen (vereda, finca, kilómetro…). */
export const zonaDe = (barrio: string, direccion: string): Zona =>
  /\b(vereda|finca|parcela|corregimiento|rural|km|kil[oó]metro)\b/i.test(
    `${barrio} ${direccion}`
  )
    ? "rural"
    : "urbano"

/** Valor de ejemplo del m² de un apartamento de estrato 5 en cada ciudad. */
const METRO: Record<string, number> = {
  Bucaramanga: 7_000_000,
  Floridablanca: 6_600_000,
  Girón: 4_600_000,
  Piedecuesta: 4_400_000,
}
/** Cuánto vale el m² de cada tipo frente al de un apartamento. */
const TIPO: Record<string, number> = {
  Casa: 0.85,
  Lote: 0.3,
  "Local comercial": 1.3,
  Oficina: 1.05,
}

/** Rango de precios parecidos en la zona; null si falta el área. */
export function precioReferencia(d: {
  ciudad: string
  tipo: string
  estrato: string
  area: number
  zona: Zona
}) {
  if (!(d.area > 0)) return null
  const medio =
    (METRO[d.ciudad.split(",")[0]] ?? 4_000_000) *
    (TIPO[d.tipo] ?? 1) *
    (1 + ((Number(d.estrato) || 3) - 5) * 0.12) *
    (d.zona === "rural" ? 0.5 : 1) *
    d.area
  const redondo = (n: number) =>
    Math.max(1, Math.round(n / 5_000_000)) * 5_000_000
  return { desde: redondo(medio * 0.75), hasta: redondo(medio * 1.25) }
}

export const correoValido = (c: string) => /^\S+@\S+\.\S+$/.test(c.trim())

export type ResultadoDocumento =
  | { estado: "ok" }
  | { estado: "nota"; mensaje: string }
  | { estado: "rechazado"; mensaje: string }
  | { estado: "bloqueado"; mensaje: string }

/**
 * Revisión automática de un documento. En la demostración se decide por el nombre del archivo:
 * «embargo», «demanda» o «extincion» bloquean; «vencido», «ilegible» y «otro dueño» se rechazan;
 * «hipoteca», «patrimonio» o «afectacion» se aceptan con una nota; el resto pasa.
 */
export function validarDocumento(archivo: string): ResultadoDocumento {
  const n = archivo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  if (/embargo|demanda|extincion/.test(n))
    return {
      estado: "bloqueado",
      mensaje:
        "El certificado muestra embargo, demanda o extinción de dominio: así no se puede publicar.",
    }
  if (/vencid/.test(n))
    return {
      estado: "rechazado",
      mensaje: "El documento tiene más de 30 días. Sube uno vigente.",
    }
  if (/otro.?dueno/.test(n))
    return {
      estado: "rechazado",
      mensaje:
        "Está a nombre de otra persona. Solo el dueño puede publicar el inmueble.",
    }
  if (/ilegible|borros|borroso/.test(n))
    return {
      estado: "rechazado",
      mensaje: "No se lee bien. Sube una copia más clara.",
    }
  if (/hipoteca|patrimonio|afectacion/.test(n))
    return {
      estado: "nota",
      mensaje:
        "Tiene hipoteca, patrimonio de familia o afectación a vivienda: se acepta y se levanta al cierre.",
    }
  return { estado: "ok" }
}
