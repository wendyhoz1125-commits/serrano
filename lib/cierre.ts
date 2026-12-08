/* Datos de ejemplo del cierre de una compra: apartado (1 %), promesa + pago del 10 %, saldo y escrituras en la notaría.
   Se reemplazan por la API real cuando exista el servidor. */
import {
  getMiOferta,
  getOfertable,
  type MiOferta,
  type Ofertable,
} from "@/lib/ofertas"

/** Parte del precio con la que se aparta el inmueble apenas se acepta la oferta (por confirmar con Serrano). */
export const PORCENTAJE_APARTADO = 0.01

/** Parte del precio que se paga junto con la firma de la promesa (por confirmar con Serrano). */
export const PORCENTAJE_PRIMER_PAGO = 0.1

/** Cita para firmar las escrituras (datos de ejemplo). */
export const NOTARIA = {
  nombre: "Notaría Segunda de Floridablanca",
  direccion: "Carrera 8 #6-20, Floridablanca",
  citaComprador: "29 de diciembre",
  citaVendedor: "18 de diciembre",
  hora: "10:00 a. m.",
}

export type Cierre = {
  oferta: MiOferta
  item: Ofertable
  /** Precio acordado: la contraoferta aceptada o la oferta. */
  acordado: number
  /** Apartado (1 %): el primer pago, apenas se acepta la oferta. */
  apartado: number
  /** Pago de la promesa (10 %), en el mismo proceso de la firma. */
  primerPago: number
  /** Saldo (89 %), antes de firmar las escrituras en la notaría. */
  saldo: number
  escrituras: string
}

export function getCierre(ofertaId: string): Cierre | undefined {
  const oferta = getMiOferta(ofertaId)
  if (!oferta || oferta.estado === "enviada") return undefined
  const item = getOfertable(oferta.ofertableId)
  if (!item) return undefined
  const acordado = oferta.contra?.monto ?? oferta.monto
  const apartado = Math.round(acordado * PORCENTAJE_APARTADO)
  const primerPago = Math.round(acordado * PORCENTAJE_PRIMER_PAGO)
  return {
    oferta,
    item,
    acordado,
    apartado,
    primerPago,
    saldo: acordado - apartado - primerPago,
    escrituras: oferta.contra?.escrituras ?? oferta.escrituras,
  }
}

/** Ofertas que ya llegaron a un acuerdo (o a una contraoferta que se puede aceptar). */
export const idsConCierre = ["of-002", "of-003", "of-004", "of-005"]
