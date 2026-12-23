/* Datos de ejemplo del flujo de ofertas (los mismos de las láminas de Claude Design).
   Se reemplazan por la API real cuando exista el servidor. */
import {
  getProject,
  getProperty,
  type PlanPagos,
  type Project,
  type Typology,
} from "@/lib/data"

/** Un apartamento del inventario del proyecto. */
export type Unidad = {
  torre: number
  piso: number
  apto: string
  tipologia: string
  precio: number
}

/** "Tipo B · Torre 1, apto 804": así se nombra una unidad en todas las pantallas. */
export const nombreUnidad = (u: Unidad) =>
  `${u.tipologia} · Torre ${u.torre}, apto ${u.apto}`

/** Algo sobre lo que se puede hacer una oferta: un inmueble o un proyecto. */
export type Ofertable = {
  id: string
  name: string
  city: string
  price: number
  /** En un proyecto el precio es "desde". */
  priceFrom: boolean
  tone: number
  kind: "inmueble" | "proyecto"
  /** Solo proyectos: lo que hay que elegir para ofertar por una unidad. */
  tipologias?: Typology[]
  torres?: number
  unidades?: Unidad[]
  /** Desde qué piso cuestan más las unidades. */
  pisosAltos?: Project["pisosAltos"]
  plan?: PlanPagos
  entrega?: string
}

/** Pisos de cada torre en los proyectos de ejemplo. */
const PISOS_EDIFICIO = 12
/** Apartamentos de cada tipología en el piso y desde qué piso hay (como en «Crear proyecto»). */
const APTOS: [string[], number][] = [
  [["01", "02"], 2],
  [["03", "04"], 2],
  [["05"], 10],
]

/** Inventario del proyecto: torre, piso y número, con el precio de los pisos altos que definió el proyecto. */
function inventario({
  typologies: tipologias,
  towers: torres,
  pisosAltos,
}: Project): Unidad[] {
  return tipologias.flatMap((t, k) => {
    const [aptos, desde] = APTOS[k] ?? APTOS[0]
    const alto =
      Math.round((t.price * (1 + (pisosAltos?.aumento ?? 0))) / 1_000_000) *
      1_000_000
    /* La tipología que solo está arriba ya trae su precio. */
    const sube = pisosAltos && desde < pisosAltos.desde
    return Array.from({ length: torres }, (_, i) => i + 1).flatMap((torre) =>
      Array.from(
        { length: PISOS_EDIFICIO - desde + 1 },
        (_, i) => desde + i
      ).flatMap((piso) =>
        aptos.map((a) => ({
          torre,
          piso,
          apto: `${piso}${a}`,
          tipologia: t.name,
          precio: sube && piso >= pisosAltos.desde ? alto : t.price,
        }))
      )
    )
  })
}

export function getOfertable(id: string): Ofertable | undefined {
  const p = getProperty(id)
  if (p) {
    return {
      id: p.id,
      name: p.name,
      city: p.city,
      price: p.price,
      priceFrom: false,
      tone: p.tone,
      kind: "inmueble",
    }
  }
  const pr = getProject(id)
  if (pr) {
    return {
      id: pr.id,
      name: pr.name,
      city: pr.city,
      price: pr.priceFrom,
      priceFrom: true,
      tone: pr.tone,
      kind: "proyecto",
      tipologias: pr.typologies,
      torres: pr.towers,
      unidades: inventario(pr),
      pisosAltos: pr.pisosAltos,
      plan: pr.plan,
      entrega: pr.delivery,
    }
  }
  return undefined
}

export type FormaPago = "contado" | "credito" | "mixto"

export const formaPagoLabel: Record<FormaPago, string> = {
  contado: "De contado",
  credito: "Con crédito",
  mixto: "Mixto",
}

export type EstadoOferta =
  | "nueva"
  | "contraoferta"
  | "aceptada"
  | "rechazada"
  | "vencida"
  | "espera"
  /** Se cerró sola al ocultar o retirar la publicación. */
  | "cerrada"

export type Oferta = {
  id: string
  comprador: string
  iniciales: string
  monto: number
  /** Precio publicado (o de la tipología) contra el que se compara. */
  precioRef: number
  pago: FormaPago
  financia?: number
  escrituras: string
  estado: EstadoOferta
  /** Texto corto de plazo: "Vence en 4 días". */
  plazo: string
  /** Solo proyectos: tipología y unidad. */
  unidad?: string
  mensaje?: string
  /** Solo unidades de proyecto con contrato: cuotas ya pagadas. */
  cuotasPagadas?: number
  /** Solo aceptadas: etapa en la que va. Usados: 2 apartar, 3 promesa, 4 escrituras. Proyectos: 2 separación, 3 contrato, 4 cuotas y entrega. */
  etapa?: number
  /** Contraofertas ya enviadas por cada parte (máximo 3 cada una). */
  contras?: { vendedor: number; comprador: number }
  /** Lo que ya contestó el vendedor en este navegador. */
  respuesta?: "aceptada" | "contraoferta" | "rechazada"
  /** Monto de la contraoferta que envió el vendedor. */
  contraMonto?: number
  /** En espera: comprador al que se le aceptó la oferta. */
  esperaA?: string
}

export type Publicacion = {
  id: string
  nombre: string
  ciudad: string
  precio: number
  precioDesde?: boolean
  tone: number
  tipo: "inmueble" | "proyecto"
  estado:
    | "Publicado"
    | "Oculta"
    | "Apartada"
    | "En validación"
    | "Firma de contrato"
    | "Cambios solicitados"
    | "Borrador"
    | "Rechazado"
    | "Retirada"
    | "Vencida"
  texto: string
  /** Solo en «Cambios solicitados»: la validación encontró datos que no coinciden después de enviar, o el equipo pidió otro documento. Un documento ilegible o vencido no llega aquí: se rechaza al subirlo. Lleva el paso del asistente (0-4, igual en inmuebles y proyectos) y qué corregir. */
  observaciones?: { paso: number; texto: string }[]
  /** Cuándo terminó la validación automática. */
  validadoEl?: string
  /** Contrato con exclusividad: sale destacado y no se vende por fuera. */
  exclusiva?: boolean
  /** Días que le quedan al contrato de corretaje (6 meses desde la firma). */
  contratoDias?: number
  vistas?: number
  visitas?: number
  ofertas: Oferta[]
}

/** Cómo se muestra cada estado: siempre una palabra. */
export const estadoPublicacion: Record<
  Publicacion["estado"],
  { texto: string; variante: "success" | "secondary" | "brand" | "info" }
> = {
  Borrador: { texto: "Borrador", variante: "secondary" },
  "En validación": { texto: "Validación", variante: "brand" },
  "Cambios solicitados": { texto: "Ajustes", variante: "info" },
  "Firma de contrato": { texto: "Contrato", variante: "info" },
  Publicado: { texto: "Publicado", variante: "success" },
  Oculta: { texto: "Oculta", variante: "secondary" },
  Apartada: { texto: "Apartada", variante: "brand" },
  Rechazado: { texto: "Rechazado", variante: "secondary" },
  Retirada: { texto: "Retirada", variante: "secondary" },
  Vencida: { texto: "Vencida", variante: "secondary" },
}

export const publicaciones: Publicacion[] = [
  {
    id: "casa-san-juan-de-giron",
    nombre: "Casa San Juan de Girón",
    ciudad: "Girón, Santander",
    precio: 735_000_000,
    tone: 2,
    tipo: "inmueble",
    estado: "Cambios solicitados",
    texto: "Hay 2 ajustes por hacer. Corrígelos y pasas a firmar el contrato.",
    validadoEl: "8 de noviembre",
    observaciones: [
      {
        paso: 0,
        texto:
          "La matrícula que escribiste no coincide con la del certificado de tradición.",
      },
      {
        paso: 2,
        texto:
          "Serrano te pide otra copia de la escritura: a la que subiste le falta una página.",
      },
    ],
    ofertas: [],
  },
  {
    id: "apartamento-el-prado",
    nombre: "Apartamento El Prado",
    ciudad: "Bucaramanga, Santander",
    precio: 480_000_000,
    tone: 4,
    tipo: "inmueble",
    estado: "En validación",
    texto:
      "Enviado hoy. Estamos validando los documentos: suele tardar unos minutos.",
    ofertas: [],
  },
  {
    id: "casa-pie-de-cuesta",
    nombre: "Casa en Pie de Cuesta",
    ciudad: "Piedecuesta, Santander",
    precio: 640_000_000,
    tone: 2,
    tipo: "inmueble",
    estado: "Firma de contrato",
    texto:
      "Pasó la validación. Firma el contrato de corretaje y queda publicado.",
    ofertas: [],
  },
  {
    id: "casa-terrazas-de-ruitoque",
    nombre: "Casa Terrazas de Ruitoque",
    ciudad: "Floridablanca, Santander",
    precio: 1_250_000_000,
    tone: 1,
    tipo: "inmueble",
    estado: "Publicado",
    texto: "En línea desde el 20 de mayo.",
    exclusiva: true,
    contratoDias: 12,
    vistas: 1240,
    visitas: 4,
    ofertas: [
      {
        id: "t1",
        comprador: "Mariana Torres",
        iniciales: "MT",
        monto: 1_200_000_000,
        precioRef: 1_250_000_000,
        pago: "credito",
        financia: 800_000_000,
        escrituras: "En 60 días",
        estado: "nueva",
        plazo: "Vence en 4 días",
        mensaje:
          "Estamos muy interesados. Podemos firmar la promesa esta misma semana.",
      },
      {
        id: "t2",
        comprador: "Andrés Martínez",
        iniciales: "AM",
        monto: 1_180_000_000,
        precioRef: 1_250_000_000,
        pago: "contado",
        escrituras: "En 30 días",
        estado: "contraoferta",
        plazo: "Vence en 2 días",
        contras: { vendedor: 3, comprador: 2 },
      },
      {
        id: "t3",
        comprador: "Luis Parra",
        iniciales: "LP",
        monto: 1_150_000_000,
        precioRef: 1_250_000_000,
        pago: "mixto",
        financia: 500_000_000,
        escrituras: "En 90 días",
        estado: "vencida",
        plazo: "Venció el 6 de nov.",
      },
    ],
  },
  {
    id: "casa-altos-del-jardin",
    nombre: "Casa Altos del Jardín",
    ciudad: "Floridablanca, Santander",
    precio: 620_000_000,
    tone: 3,
    tipo: "inmueble",
    estado: "Apartada",
    texto: "El comprador pagó el 1 %. Falta la promesa.",
    contratoDias: 96,
    vistas: 860,
    visitas: 5,
    ofertas: [
      {
        id: "a1",
        comprador: "Ricardo Salas",
        iniciales: "RS",
        monto: 605_000_000,
        precioRef: 620_000_000,
        pago: "mixto",
        financia: 280_000_000,
        escrituras: "En 60 días",
        estado: "aceptada",
        plazo: "Apartado pagado · falta la promesa",
        etapa: 3,
      },
    ],
  },
  {
    id: "apartamento-parque-san-pio",
    nombre: "Apartamento Parque San Pío",
    ciudad: "Bucaramanga, Santander",
    precio: 590_000_000,
    tone: 5,
    tipo: "inmueble",
    estado: "Apartada",
    texto: "Promesa firmada y 10 % pagado. Faltan los costos y la notaría.",
    contratoDias: 74,
    vistas: 1105,
    visitas: 6,
    ofertas: [
      {
        id: "s1",
        comprador: "Paula Serna",
        iniciales: "PS",
        monto: 585_000_000,
        precioRef: 590_000_000,
        pago: "credito",
        financia: 380_000_000,
        escrituras: "En 45 días",
        estado: "aceptada",
        plazo: "Promesa firmada · faltan escrituras",
        etapa: 4,
      },
    ],
  },
  {
    id: "reserva-de-piedecuesta",
    nombre: "Reserva de Piedecuesta",
    ciudad: "Piedecuesta, Santander",
    precio: 345_000_000,
    precioDesde: true,
    tone: 4,
    tipo: "proyecto",
    estado: "Publicado",
    texto: "En línea desde el 20 de oct · 3 tipologías.",
    vistas: 1980,
    visitas: 7,
    ofertas: [
      {
        id: "p1",
        comprador: "Laura Gómez",
        iniciales: "LG",
        monto: 460_000_000,
        precioRef: 472_000_000,
        pago: "credito",
        financia: 300_000_000,
        escrituras: "En 60 días",
        estado: "nueva",
        plazo: "Vence en 5 días",
        unidad: "Tipo B · Torre 1, apto 804",
      },
      {
        id: "p2",
        comprador: "Sergio Vélez",
        iniciales: "SV",
        monto: 338_000_000,
        precioRef: 345_000_000,
        pago: "contado",
        escrituras: "En 45 días",
        estado: "nueva",
        plazo: "Vence en 3 días",
        unidad: "Tipo A · Torre 2, apto 502",
      },
      {
        id: "p3",
        comprador: "Daniela Pardo",
        iniciales: "DP",
        monto: 575_000_000,
        precioRef: 590_000_000,
        pago: "credito",
        financia: 400_000_000,
        escrituras: "En 90 días",
        estado: "contraoferta",
        plazo: "Vence en 2 días",
        unidad: "Tipo C · Torre 1, apto 1105",
      },
      {
        id: "p4",
        comprador: "Julián Rojas",
        iniciales: "JR",
        monto: 330_000_000,
        precioRef: 345_000_000,
        pago: "credito",
        financia: 250_000_000,
        escrituras: "En 60 días",
        estado: "rechazada",
        plazo: "Rechazada el 5 de nov.",
        unidad: "Tipo A · Torre 1, apto 302",
      },
      {
        id: "p5",
        comprador: "Natalia Cruz",
        iniciales: "NC",
        monto: 450_000_000,
        precioRef: 472_000_000,
        pago: "mixto",
        financia: 200_000_000,
        escrituras: "En 90 días",
        estado: "vencida",
        plazo: "Venció el 3 de nov.",
        unidad: "Tipo B · Torre 2, apto 703",
      },
      {
        id: "p6",
        comprador: "Camila Duarte",
        iniciales: "CD",
        monto: 340_000_000,
        precioRef: 345_000_000,
        pago: "credito",
        financia: 250_000_000,
        escrituras: "En 60 días",
        estado: "aceptada",
        plazo: "Falta que pague la separación",
        unidad: "Tipo A · Torre 2, apto 402",
        etapa: 2,
      },
      {
        id: "p7",
        comprador: "Felipe Ortiz",
        iniciales: "FO",
        monto: 468_000_000,
        precioRef: 472_000_000,
        pago: "mixto",
        financia: 220_000_000,
        escrituras: "En 60 días",
        estado: "aceptada",
        plazo: "Separación pagada · falta el contrato",
        unidad: "Tipo B · Torre 1, apto 903",
        etapa: 3,
      },
      {
        id: "p8",
        comprador: "Isabel Mejía",
        iniciales: "IM",
        monto: 585_000_000,
        precioRef: 590_000_000,
        pago: "credito",
        financia: 380_000_000,
        escrituras: "En 45 días",
        estado: "aceptada",
        plazo: "Contrato firmado · paga las cuotas",
        unidad: "Tipo C · Torre 2, apto 1205",
        etapa: 4,
        cuotasPagadas: 8,
      },
    ],
  },
  {
    id: "mirador-de-floridablanca",
    nombre: "Mirador de Floridablanca",
    ciudad: "Floridablanca, Santander",
    precio: 395_000_000,
    precioDesde: true,
    tone: 2,
    tipo: "proyecto",
    estado: "En validación",
    texto:
      "Enviado hoy. Estamos validando los documentos: suele tardar unos minutos.",
    ofertas: [],
  },
  {
    id: "altos-de-la-colina",
    nombre: "Altos de la Colina",
    ciudad: "Bucaramanga, Santander",
    precio: 410_000_000,
    precioDesde: true,
    tone: 3,
    tipo: "proyecto",
    estado: "Borrador",
    texto: "Llevas 2 de 4 pasos. Faltan los documentos y el envío.",
    ofertas: [],
  },
  {
    id: "casa-pan-de-azucar",
    nombre: "Casa Pan de Azúcar",
    ciudad: "Bucaramanga, Santander",
    precio: 980_000_000,
    tone: 3,
    tipo: "inmueble",
    estado: "Rechazado",
    texto:
      "No se publicó: el certificado muestra un embargo. Puedes publicarla cuando se levante.",
    ofertas: [],
  },
  {
    id: "apartamento-mirador-del-rio",
    nombre: "Apartamento Mirador del Río",
    ciudad: "Bucaramanga, Santander",
    precio: 365_000_000,
    tone: 5,
    tipo: "inmueble",
    estado: "Vencida",
    texto: "El contrato venció el 3 de nov.",
    contratoDias: 0,
    ofertas: [],
  },
  {
    id: "casa-los-pinos",
    nombre: "Casa Los Pinos",
    ciudad: "Floridablanca, Santander",
    precio: 520_000_000,
    tone: 1,
    tipo: "inmueble",
    estado: "Retirada",
    texto: "La retiraste el 28 de oct.",
    ofertas: [],
  },
]

/** En los ejemplos, los proyectos son de la constructora y los inmuebles, del propietario. */
export const esDeCuenta = (
  p: Pick<Publicacion, "tipo">,
  cuenta: "propietario" | "constructora"
) => p.tipo === (cuenta === "constructora" ? "proyecto" : "inmueble")

export const getPublicacion = (id: string) =>
  publicaciones.find((p) => p.id === id)

export const getOfertaRecibida = (pubId: string, ofertaId: string) =>
  getPublicacion(pubId)?.ofertas.find((o) => o.id === ofertaId)

/* ---- Ofertas del comprador ---- */

export type EstadoMiOferta =
  | "enviada"
  | "contraoferta"
  | "aceptada"
  /** El vendedor aceptó otra oferta y falta que le paguen el apartado. */
  | "espera"
  | "retirada"
  | "rechazada"

/** Un precio propuesto en la negociación, por el comprador o el vendedor. */
export type Propuesta = {
  de: "comprador" | "vendedor"
  monto: number
  escrituras: string
}

export type MiOferta = {
  id: string
  ofertableId: string
  estado: EstadoMiOferta
  monto: number
  pago: FormaPago
  financia?: number
  escrituras: string
  vigencia: string
  enviada: string
  /** Cuánto queda mientras se espera respuesta: "Vence en 5 días". */
  plazo?: string
  contra?: { monto: number; escrituras: string; mensaje: string }
  /** Precios que se cruzaron después de la primera contraoferta, en orden. */
  negociacion?: Propuesta[]
  /** Ya pagó el 1 % con el que se aparta el inmueble: falta firmar la promesa y pagar el 10 %. */
  apartadoPagado?: boolean
  /** Ya firmó la promesa y pagó el 10 %: falta crédito, seguro, escrituras y saldo. */
  promesaPagada?: boolean
  /** Ya pagó su parte del saldo y sus gastos: sigue la cita en la notaría. */
  saldoPagado?: boolean
  /** Ya firmó las escrituras en la notaría: compra terminada. */
  escriturado?: boolean
}

export const misOfertas: MiOferta[] = [
  {
    id: "of-001",
    ofertableId: "casa-los-cambulos",
    estado: "enviada",
    monto: 850_000_000,
    pago: "credito",
    financia: 600_000_000,
    escrituras: "En 60 días",
    vigencia: "13 de noviembre",
    enviada: "8 de noviembre",
    plazo: "Vence en 5 días",
  },
  {
    id: "of-002",
    ofertableId: "casa-villa-campestre",
    estado: "contraoferta",
    monto: 700_000_000,
    pago: "credito",
    financia: 480_000_000,
    escrituras: "En 60 días",
    vigencia: "12 de noviembre",
    enviada: "6 de noviembre",
    plazo: "Vence en 3 días",
    contra: {
      monto: 720_000_000,
      escrituras: "En 45 días",
      mensaje: "Podemos llegar a $ 720 millones si firmamos en 45 días.",
    },
  },
  {
    id: "of-003",
    ofertableId: "casa-lagos-del-cacique",
    estado: "aceptada",
    monto: 950_000_000,
    pago: "credito",
    financia: 600_000_000,
    escrituras: "En 45 días",
    vigencia: "—",
    enviada: "5 de noviembre",
  },
  {
    id: "of-004",
    ofertableId: "casa-conjunto-canaveral",
    estado: "aceptada",
    monto: 605_000_000,
    pago: "credito",
    financia: 400_000_000,
    escrituras: "En 45 días",
    vigencia: "—",
    enviada: "12 de octubre",
    apartadoPagado: true,
    promesaPagada: true,
  },
  {
    id: "of-005",
    ofertableId: "apartamento-provenza",
    estado: "aceptada",
    monto: 525_000_000,
    pago: "credito",
    financia: 350_000_000,
    escrituras: "En 60 días",
    vigencia: "—",
    enviada: "2 de noviembre",
    apartadoPagado: true,
  },
]

export const getMiOferta = (id: string) => misOfertas.find((o) => o.id === id)

/* ---- Ofertas y publicaciones que se cerraron sin avanzar ---- */

export type OfertaCerrada = {
  id: string
  ofertableId: string
  estado: "rechazada" | "vencida"
  monto: number
  pago: FormaPago
  escrituras: string
  enviada: string
  /** Día en que el vendedor respondió o en que venció. */
  cerrada: string
  motivo: string
  mensaje?: string
  /** Lo que valía la oferta; la eligió quien la hizo. */
  vigencia?: string
}

export const ofertasCerradas: OfertaCerrada[] = [
  {
    id: "of-006",
    ofertableId: "apartamento-cabecera",
    estado: "rechazada",
    monto: 370_000_000,
    pago: "credito",
    escrituras: "En 60 días",
    enviada: "28 de octubre",
    cerrada: "30 de octubre",
    motivo: "el monto es muy bajo",
    mensaje:
      "Gracias por tu interés. Por ahora no es posible aceptar esa cifra.",
  },
  {
    id: "of-007",
    ofertableId: "casa-los-cambulos",
    estado: "vencida",
    monto: 820_000_000,
    pago: "credito",
    escrituras: "En 60 días",
    enviada: "30 de octubre",
    cerrada: "4 de noviembre",
    vigencia: "5 días",
    motivo: "el vendedor no respondió antes del 4 de noviembre",
  },
]

export const getOfertaCerrada = (id: string) =>
  ofertasCerradas.find((o) => o.id === id)

export const publicacionesNoAprobadas = [
  {
    id: "casa-pan-de-azucar",
    nombre: "Casa Pan de Azúcar",
    ciudad: "Bucaramanga, Santander",
    precio: 980_000_000,
    enviada: "6 de noviembre",
    cerrada: "6 de noviembre",
    motivo: "el certificado de tradición muestra un embargo",
    mensaje:
      "Con embargo, demanda o extinción de dominio no se puede publicar. Cuando se levante, sube un certificado nuevo.",
  },
]

/** "4,5 % menos que el precio" / "igual al precio". */
export function diferenciaPct(monto: number, ref: number) {
  const d = (1 - monto / ref) * 100
  if (Math.abs(d) < 0.05) return "igual al precio"
  const t = Math.abs(d).toLocaleString("es-CO", { maximumFractionDigits: 1 })
  return d > 0 ? `${t} % menos que el precio` : `${t} % más que el precio`
}
