/* Única fuente de los porcentajes de una venta: la usan la calculadora, los formularios de
   publicar y la liquidación de costos. En el servidor saldrán de la configuración del administrador.
   Notaría, impuesto y registro son valores de ejemplo hasta que los confirme el abogado. */

/** Comisión mínima de Serrano por tipo de cliente y zona del inmueble. El cliente puede ofrecer una mayor. */
export const COMISIONES = {
  propietario: { urbano: 0.05, rural: 0.03 },
  constructora: { urbano: 0.0333, rural: 0.02 },
}
/** IVA: se cobra sobre la comisión, en línea aparte. */
export const IVA = 0.19
/** Gastos notariales de la escritura: total 0,54 % del valor, mitad vendedor y mitad comprador. */
export const NOTARIALES = 0.0054
/** Impuesto de beneficencia (1,67 %) y registro (0,5 %): los paga el comprador. */
export const IMPUESTO_REGISTRO = 0.0217
/** Retención en la fuente: 1 % del valor, la asume el vendedor y se descuenta de su impuesto de renta. */
export const RETENCION = 0.01

/** 0.0027 → "0,27". */
export const pct = (n: number) =>
  (n * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })

/** Lo que se le descuenta al vendedor, como parte del precio. */
export function gastosVendedor(
  comision: number = COMISIONES.propietario.urbano
) {
  const iva = comision * IVA
  const notariales = NOTARIALES / 2
  return {
    comision,
    iva,
    notariales,
    retencion: RETENCION,
    total: comision + iva + notariales + RETENCION,
  }
}
