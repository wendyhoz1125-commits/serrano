/* Las 5 etapas de una oferta, de que se envia a la entrega de escrituras.
   Para cada etapa: que hace el comprador y que hace el vendedor. */
import type { MiOferta, Oferta } from "@/lib/ofertas"

export const ETAPAS = [
  {
    titulo: "Oferta enviada",
    comprador: "Envía su oferta: monto, forma de pago y plazo de escrituras.",
    vendedor: "Recibe el aviso con la oferta y los datos del comprador.",
  },
  {
    titulo: "Revisión",
    comprador:
      "Espera la respuesta (hasta 5 días). Si hay contraoferta, la acepta o la rechaza.",
    vendedor: "Con el asesor de Serrano, acepta, contraoferta o rechaza.",
  },
  {
    titulo: "Apartar (1 %)",
    comprador:
      "Paga el 1 % del valor acordado: el inmueble queda apartado a su nombre.",
    vendedor: "Espera el apartado. Al llegar, el inmueble sale de la venta.",
  },
  {
    titulo: "Promesa de compra (10 %)",
    comprador: "Firma la promesa de forma digital y paga el 10 %.",
    vendedor: "Firma la promesa de compraventa de forma digital.",
  },
  {
    titulo: "Entrega de escrituras",
    comprador:
      "Firma escrituras y paga el saldo (89 %), con crédito o recursos propios.",
    vendedor: "Firma escrituras, recibe el saldo y entrega el inmueble.",
  },
] as const

export const NOMBRES_ETAPAS = ETAPAS.map((e) => e.titulo)

/** Etapa en la que va una oferta del comprador (0 a 4). */
export function etapaComprador(o: MiOferta) {
  if (o.estado === "enviada") return 0
  if (o.estado === "contraoferta") return 1
  if (o.promesaPagada) return 4
  if (o.apartadoPagado) return 3
  return 2
}

/** Etapa de una oferta recibida; null si ya se cerró sin acuerdo. */
export function etapaVendedor(o: Oferta) {
  if (o.estado === "nueva") return 0
  if (o.estado === "contraoferta") return 1
  if (o.estado === "aceptada") return o.etapa ?? 2
  return null
}
