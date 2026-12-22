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
    vendedor:
      "Decide si acepta, contraoferta o rechaza; su asesor de Serrano acompaña.",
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
      "Acepta los costos, paga su parte del saldo con sus gastos y firma las escrituras en la notaría. Si usa crédito, el banco gira el resto tras el registro.",
    vendedor:
      "Acepta los costos y firma las escrituras en la notaría. Tras el registro recibe su dinero y entrega el inmueble.",
  },
] as const

/** Las 5 etapas al comprar una unidad de proyecto: sin 1 %, 10 % ni promesa. */
export const ETAPAS_PROYECTO = [
  {
    titulo: "Oferta por la unidad",
    comprador:
      "Elige la unidad y la toma al precio publicado u ofrece otro precio.",
    vendedor: "Recibe la oferta con la unidad y la forma de pago.",
  },
  {
    titulo: "Revisión",
    comprador:
      "Espera la respuesta. Si hay contraoferta, la acepta, responde con otra o se retira.",
    vendedor: "La constructora acepta, contraoferta o rechaza.",
  },
  {
    titulo: "Separación",
    comprador:
      "Paga la separación en 3 días hábiles a la fiducia del proyecto. Ahí se bloquea la unidad.",
    vendedor: "Espera el pago. Hasta que llegue, la unidad sigue disponible.",
  },
  {
    titulo: "Contrato de la unidad",
    comprador: "Firma el contrato de forma digital en 5 días hábiles.",
    vendedor: "La constructora firma el contrato de forma digital.",
  },
  {
    titulo: "Cuotas y entrega",
    comprador:
      "Paga la cuota inicial en cuotas y el saldo al recibir, con recursos propios o crédito.",
    vendedor:
      "Informa el avance de la obra. Al terminar escritura, registra y entrega.",
  },
] as const

export const NOMBRES_ETAPAS = ETAPAS.map((e) => e.titulo)

/** "Etapa 2 de 5 · Revisión" (la etapa se cuenta desde 0). */
export const textoEtapa = (etapa: number, proyecto = false) =>
  `Etapa ${etapa + 1} de 5 · ${(proyecto ? ETAPAS_PROYECTO : ETAPAS)[etapa].titulo}`

/** Etapa en la que va una oferta del comprador (0 a 4); 5 si la compra terminó. */
export function etapaComprador(o: MiOferta) {
  if (o.estado === "enviada") return 0
  if (o.estado === "contraoferta") return 1
  if (o.escriturado) return 5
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
