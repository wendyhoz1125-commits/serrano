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

export type ResultadoDocumento =
  | { estado: "ok" }
  | { estado: "nota"; mensaje: string }
  | { estado: "rechazado"; mensaje: string }
  | { estado: "bloqueado"; mensaje: string }

/**
 * Revisión automática de un documento. En la demostración se decide por el nombre del archivo:
 * «embargo», «demanda» o «extincion» bloquean; «vencido» e «ilegible» se rechazan;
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
