/* Datos de ejemplo del cierre de una compra: apartado (1 %), promesa + pago del 10 %, saldo y escrituras en la notaría.
   Se reemplazan por la API real cuando exista el servidor. */
import {
  getMiOferta,
  getOfertable,
  type FormaPago,
  type MiOferta,
  type Ofertable,
} from "@/lib/ofertas"
import {
  COMISIONES,
  IMPUESTO_REGISTRO,
  IVA,
  NOTARIALES,
  RETENCION,
  pct,
} from "@/lib/gastos"

/** Parte del precio con la que se aparta el inmueble apenas se acepta la oferta (por confirmar con Serrano). */
export const PORCENTAJE_APARTADO = 0.01

/** Parte del precio que se paga junto con la firma de la promesa (por confirmar con Serrano). */
export const PORCENTAJE_PRIMER_PAGO = 0.1

/** Cita para firmar las escrituras (datos de ejemplo). */
export const NOTARIA = {
  nombre: "Notaría Segunda de Floridablanca",
  direccion: "Carrera 8 #6-20, Floridablanca",
  cita: "29 de diciembre",
  hora: "10:00 a. m.",
}

/** Cómo se reparte el precio acordado. */
export type Valores = {
  /** Precio acordado: la contraoferta aceptada o la oferta. */
  acordado: number
  /** Apartado (1 %): el primer pago, apenas se acepta la oferta. */
  apartado: number
  /** Pago de la promesa (10 %), en el mismo proceso de la firma. */
  primerPago: number
  /** Saldo (89 %): el crédito más los recursos propios. */
  saldo: number
  /** Parte del saldo que gira el banco directo al vendedor, después del registro. */
  credito: number
  /** Parte del saldo que paga el comprador antes de firmar las escrituras. */
  saldoPropio: number
}

export function valores(
  acordado: number,
  pago: FormaPago,
  financia = 0
): Valores {
  const apartado = Math.round(acordado * PORCENTAJE_APARTADO)
  const primerPago = Math.round(acordado * PORCENTAJE_PRIMER_PAGO)
  const saldo = acordado - apartado - primerPago
  const credito = pago === "contado" ? 0 : Math.min(financia, saldo)
  return {
    acordado,
    apartado,
    primerPago,
    saldo,
    credito,
    saldoPropio: saldo - credito,
  }
}

export type Cierre = Valores & {
  oferta: MiOferta
  item: Ofertable
  escrituras: string
}

export function getCierre(ofertaId: string): Cierre | undefined {
  const oferta = getMiOferta(ofertaId)
  if (!oferta || oferta.estado === "enviada") return undefined
  const item = getOfertable(oferta.ofertableId)
  if (!item) return undefined
  return {
    oferta,
    item,
    ...valores(
      oferta.contra?.monto ?? oferta.monto,
      oferta.pago,
      oferta.financia
    ),
    escrituras: oferta.contra?.escrituras ?? oferta.escrituras,
  }
}

/** Ofertas que ya llegaron a un acuerdo (o a una contraoferta que se puede aceptar). */
export const idsConCierre = ["of-002", "of-003", "of-004", "of-005"]

/* ---- Liquidación de costos (flujo 7) ---- */

/** Gastos que se suman al finalizar la compra. No se cobran ni se muestran al crear la publicación. */
export function gastosAgregados(valor: number) {
  const notaria = Math.round(valor * (NOTARIALES / 2))
  const registro = Math.round(valor * IMPUESTO_REGISTRO)
  const retencion = Math.round(valor * RETENCION)
  const mitad = `Mitad de la notaría (${pct(NOTARIALES / 2)} %)`
  return {
    comprador: {
      filas: [
        [mitad, notaria],
        ["Impuesto y registro (aprox.)", registro],
      ] as [string, number][],
      total: notaria + registro,
    },
    vendedor: {
      filas: [
        [mitad, notaria],
        [`Retención en la fuente (${pct(RETENCION)} %)`, retencion],
      ] as [string, number][],
      total: notaria + retencion,
    },
  }
}

/** Lo que paga cada parte al cierre. Valores de ejemplo hasta que los entregue el servidor. */
export function liquidacion(
  v: Valores,
  porcentaje: number = COMISIONES.propietario.urbano
) {
  const comision = Math.round(v.acordado * porcentaje)
  const iva = Math.round(comision * IVA)
  const gastos = gastosAgregados(v.acordado)
  const descuentos = comision + iva + gastos.vendedor.total
  return {
    comprador: [["Saldo con recursos propios", v.saldoPropio]] as [
      string,
      number,
    ][],
    /** Notaría, impuesto y registro (comprador); notaría y retención (vendedor). */
    gastos,
    /** Lo que paga el comprador por la pasarela antes de las escrituras. */
    aPagar: v.saldoPropio + gastos.comprador.total,
    vendedor: [
      [`Comisión de Serrano (${pct(porcentaje)} %)`, comision],
      [`IVA de la comisión (${pct(IVA)} %)`, iva],
    ] as [string, number][],
    descuentos,
    /** Lo que recibe el vendedor: del banco (el crédito) y de la fiduciaria (el resto). */
    giro: v.acordado - descuentos,
  }
}
