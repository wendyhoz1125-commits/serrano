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

/* ---- Liquidación de costos (flujo 7) ---- */

const COMISION_URBANO = 0.05
const IVA_COMISION = 0.19

export type FilaLiquidacion = {
  concepto: string
  quien: string
  valor: number | null
  nota?: string
}

/** Lo que paga cada parte al cierre. Valores de ejemplo hasta que los entregue el servidor. */
export function liquidacion(c: Cierre): FilaLiquidacion[] {
  const comision = Math.round(c.acordado * COMISION_URBANO)
  return [
    { concepto: "Saldo del precio (89 %)", quien: "Comprador", valor: c.saldo },
    {
      concepto: "Comisión de Serrano (5 %)",
      quien: "Vendedor",
      valor: comision,
    },
    {
      concepto: "IVA de la comisión (19 %)",
      quien: "Vendedor",
      valor: Math.round(comision * IVA_COMISION),
      nota: "En línea aparte",
    },
    {
      concepto: "Gastos de notaría (0,27 %)",
      quien: "Por mitades",
      valor: Math.round(c.acordado * 0.0027),
    },
    {
      concepto: "Impuesto de beneficencia y registro",
      quien: "Comprador",
      valor: Math.round(c.acordado * 0.01),
      nota: "Aproximado",
    },
    {
      concepto: "Retención en la fuente (1 %)",
      quien: "Vendedor",
      valor: Math.round(c.acordado * 0.01),
    },
    {
      concepto: "Pago de la hipoteca",
      quien: "Vendedor",
      valor: null,
      nota: "No aplica",
    },
  ]
}

/** Lo que se gira al vendedor: el precio menos comisión, IVA y retención. */
export function giroAlVendedor(c: Cierre) {
  const f = liquidacion(c)
  return c.acordado - (f[1].valor ?? 0) - (f[2].valor ?? 0) - (f[5].valor ?? 0)
}
