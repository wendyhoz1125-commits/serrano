"use client"

import { useSyncExternalStore } from "react"

import { guardarMarca, useMarcas } from "@/lib/avance"

/* Solicitudes de crédito de demostración (las mismas de las láminas de Claude Design).
   Las nuevas se guardan solo en este navegador; se reemplazan por la API real cuando exista el servidor. */

export type EstadoCredito =
  | "borrador"
  | "estudio"
  | "cambios"
  | "aprobada"
  | "desembolsada"
  | "no_aprobada"
  | "cerrada"

/** Algo que la entidad o el asesor pide corregir antes de seguir con el estudio. */
export type CambioPedido = {
  id: string
  titulo: string
  nota: string
  /** Si es un documento, se sube otra vez y se revisa solo. */
  documento?: boolean
}

/** Lo que ofrece una entidad. El asesor trae varias y la persona elige una. */
export type OpcionCredito = {
  entidad: string
  monto: number
  tasa: string
  plazo: number
  /** Cuota mensual estimada. */
  cuota: number
}

/** Compra a la que queda unida la solicitud: una oferta aceptada o una unidad de proyecto. */
export type CompraCredito = { id: string; nombre: string; href: string }

export type SolicitudCredito = {
  id: string
  titulo: string
  detalle: string
  monto: number
  plazo: number
  estado: EstadoCredito
  /** Etapa en curso: 1 enviada, 2 revisión, 3 respuesta, 4 aceptación; 5 si ya terminó. */
  etapa: 1 | 2 | 3 | 4 | 5
  enviada: string
  /** Solo cuando el estado es "no_aprobada": la respuesta de la entidad. */
  respuesta?: {
    fecha: string
    motivo: string
    cuota: number
    capacidad: number
    puedes: number
  }
  /** Solo cuando el estado es "cerrada": por qué se cerró (la persona desistió). */
  cierre?: { fecha: string; motivo: string }
  /** Solo cuando el estado es "cambios": lo que hay que corregir. */
  cambios?: CambioPedido[]
  /** Solo cuando está aprobada: opciones de varias entidades y hasta cuándo valen. */
  opciones?: OpcionCredito[]
  vigencia?: string
  /** La opción que la persona ya eligió y aceptó. */
  elegida?: OpcionCredito
  compra?: CompraCredito
  /** Solo las que se hacen en esta sesión. */
  nueva?: boolean
}

/** Condiciones de los simuladores. Tasas, porcentajes y mínimos son de ejemplo: los confirma la entidad. */
export const condicionesCredito = {
  vivienda: {
    nombre: "Crédito hipotecario",
    tasa: 0.12,
    financia: 0.7,
    montoMin: 30_000_000,
    plazos: ["5", "10", "15", "20", "25", "30"],
    plazo: "20",
  },
  leasing: {
    nombre: "Leasing habitacional",
    tasa: 0.125,
    financia: 0.8,
    montoMin: 30_000_000,
    plazos: ["5", "10", "15", "20"],
    plazo: "15",
  },
  libre: {
    nombre: "Libre inversión",
    tasa: 0.22,
    financia: 1,
    montoMin: 5_000_000,
    plazos: ["1", "3", "5", "7"],
    plazo: "5",
  },
}

/** Cuota mensual de un préstamo con tasa efectiva anual (0,12 = 12 %). */
export function cuotaMensual(monto: number, tasaAnual: number, anos: number) {
  const i = Math.pow(1 + tasaAnual, 1 / 12) - 1
  return (monto * i) / (1 - Math.pow(1 + i, -12 * anos))
}

/** Opciones de ejemplo: las reales las registra el asesor con cada entidad. */
export const opcionesDe = (monto: number, plazo: number): OpcionCredito[] =>
  (
    [
      ["Bancolombia", 0.112],
      ["Davivienda", 0.116],
      ["Banco de Bogotá", 0.121],
    ] as const
  ).map(([entidad, tasa]) => ({
    entidad,
    monto,
    tasa: `${(tasa * 100).toFixed(1).replace(".", ",")} % E.A.`,
    plazo,
    cuota: Math.round(cuotaMensual(monto, tasa, plazo) / 1000) * 1000,
  }))

const VIGENCIA = "15 de enero de 2027"

export const solicitudesBase: SolicitudCredito[] = [
  {
    id: "CR-20261029-0035",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Casa Conjunto Cañaveral · enviada el 29 de octubre",
    monto: 400_000_000,
    plazo: 20,
    estado: "estudio",
    etapa: 2,
    enviada: "29 de octubre",
    compra: {
      id: "of-004",
      nombre: "Casa Conjunto Cañaveral",
      href: "/plataforma/mis-ofertas/of-004",
    },
  },
  {
    id: "CR-20261106-0042",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Apartamento Cabecera · enviada el 6 de noviembre",
    monto: 280_000_000,
    plazo: 25,
    estado: "estudio",
    etapa: 2,
    enviada: "6 de noviembre",
  },
  {
    id: "CR-20261030-0027",
    titulo: "Crédito de vivienda · vivienda nueva",
    detalle: "Vista Real · enviada el 30 de octubre",
    monto: 320_000_000,
    plazo: 20,
    estado: "cambios",
    etapa: 2,
    enviada: "30 de octubre",
    cambios: [
      {
        id: "laboral",
        titulo: "Certificado laboral",
        nota: "El certificado tiene más de 30 días. Sube uno con fecha de este mes.",
        documento: true,
      },
      {
        id: "ingresos",
        titulo: "Ingresos mensuales",
        nota: "El valor no coincide con tus extractos. Confírmalo o corrígelo.",
      },
    ],
  },
  {
    id: "CR-20261021-0031",
    titulo: "Crédito de vivienda · vivienda nueva",
    detalle: "Mirador del Sol · enviada el 21 de octubre",
    monto: 210_000_000,
    plazo: 20,
    estado: "aprobada",
    etapa: 3,
    enviada: "21 de octubre",
    opciones: opcionesDe(210_000_000, 20),
    vigencia: VIGENCIA,
  },
  {
    id: "CR-20260815-0009",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Apartamento en Cañaveral · enviada el 15 de agosto",
    monto: 300_000_000,
    plazo: 20,
    estado: "no_aprobada",
    etapa: 3,
    enviada: "15 de agosto",
    respuesta: {
      fecha: "28 de agosto",
      motivo: "Tus ingresos no alcanzan para la cuota de este monto",
      cuota: 3_150_000,
      capacidad: 2_000_000,
      puedes: 190_000_000,
    },
  },
  {
    id: "CR-20260914-0012",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Sin inmueble escogido · enviada el 14 de septiembre",
    monto: 150_000_000,
    plazo: 15,
    estado: "cerrada",
    etapa: 2,
    enviada: "14 de septiembre",
    cierre: {
      fecha: "20 de septiembre",
      motivo: "Ya conseguí el crédito con otra entidad",
    },
  },
]

export const estadoCredito: Record<
  EstadoCredito,
  { texto: string; variante: "info" | "success" | "secondary" | "destructive" }
> = {
  borrador: { texto: "Borrador", variante: "secondary" },
  estudio: { texto: "Revisión", variante: "info" },
  cambios: { texto: "Correcciones", variante: "destructive" },
  aprobada: { texto: "Aprobada", variante: "success" },
  desembolsada: { texto: "Desembolsado", variante: "success" },
  no_aprobada: { texto: "Rechazada", variante: "secondary" },
  cerrada: { texto: "Cerrada", variante: "secondary" },
}

export const etapasCredito = ["Enviada", "Revisión", "Respuesta", "Aceptación"]

const KEY = "serrano:creditos"
let cache: { raw: string; lista: SolicitudCredito[] } = { raw: "", lista: [] }
const vacia: SolicitudCredito[] = []

function leer(): SolicitudCredito[] {
  try {
    const raw = localStorage.getItem(KEY) ?? ""
    if (raw !== cache.raw) {
      cache = { raw, lista: raw ? (JSON.parse(raw) as SolicitudCredito[]) : [] }
    }
    return cache.lista
  } catch {
    return vacia
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:creditos", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:creditos", cb)
  }
}

/**
 * Demostración: siempre se ven las de ejemplo (más las que se envíen en este navegador). La vista vacía
 * de la primera vez se ve con `?vacia` en la dirección.
 */
export function useSolicitudes() {
  const nuevas = useSyncExternalStore(subscribe, leer, () => vacia)
  const cierres = useSyncExternalStore(subscribe, leerCierres, () => sinCierres)
  const borrador = useBorrador()
  const marcas = useMarcas()
  const base: SolicitudCredito[] = borrador
    ? [
        {
          id: "BORRADOR",
          titulo: "Crédito de vivienda · borrador",
          detalle: `Guardada en el paso ${borrador.paso + 1} de 6`,
          monto: borrador.d.monto,
          plazo: Number(borrador.d.plazo) || 20,
          estado: "borrador",
          etapa: 1,
          enviada: "hoy",
        },
        ...nuevas,
        ...solicitudesBase,
      ]
    : [...nuevas, ...solicitudesBase]
  return base.map((x): SolicitudCredito => {
    if (cierres[x.id]) return { ...x, estado: "cerrada", cierre: cierres[x.id] }
    /* El asesor registró las opciones que consiguió. */
    const s: SolicitudCredito =
      x.estado === "estudio" && marcas.includes(`cr:${x.id}:opciones`)
        ? {
            ...x,
            estado: "aprobada",
            etapa: 3,
            opciones: opcionesDe(x.monto, x.plazo),
            vigencia: VIGENCIA,
          }
        : x
    const elegida = s.opciones?.find((_, i) =>
      marcas.includes(`cr:${s.id}:acepta-${i}`)
    )
    if (!elegida) return s
    /* El desembolso se confirma una sola vez, en el cierre de la compra. */
    const desembolsado = marcas.includes(
      s.compra ? `${s.compra.id}:desembolsado` : `cr:${s.id}:desembolsado`
    )
    return {
      ...s,
      elegida,
      etapa: 5,
      estado: desembolsado ? "desembolsada" : s.estado,
    }
  })
}

export const aceptarOpcion = (id: string, i: number) =>
  guardarMarca(`cr:${id}:acepta-${i}`)

/** El crédito de una compra: a dónde ir y qué falta. */
export function useCreditoCompra(compraId: string) {
  const s = useSolicitudes().find(
    (x) => x.compra?.id === compraId && x.estado !== "cerrada"
  )
  return {
    s,
    /** Ya eligió entidad y aceptó sus condiciones. */
    listo: !!s?.elegida,
    href: s
      ? `/plataforma/creditos/solicitud?id=${encodeURIComponent(s.id)}`
      : `/plataforma/creditos/nueva?compra=${encodeURIComponent(compraId)}`,
    boton: !s
      ? "Pedir mi crédito"
      : s.estado === "cambios"
        ? "Corregir mi solicitud"
        : s.estado === "aprobada" && !s.elegida
          ? "Elegir mi crédito"
          : "Ver mi crédito",
  }
}

/** El crédito debe estar aprobado 15 días antes de las escrituras. */
export const DIAS_ANTES_ESCRITURAS = 15

/** Días que quedan para el crédito según el plazo de las escrituras ("En 45 días"). */
export const diasParaCredito = (escrituras: string) =>
  Number(escrituras.replace(/\D/g, "")) - DIAS_ANTES_ESCRITURAS

/* Lo simulado pasa a la solicitud, para no escribirlo dos veces. */
export type Simulacion = {
  tipoCredito: string
  monto: number
  valor: number
  plazo: string
}
const KEY_SIMULACION = "serrano:credito-simulado"

export function guardarSimulacion(s: Simulacion) {
  try {
    sessionStorage.setItem(KEY_SIMULACION, JSON.stringify(s))
  } catch {}
}

export function leerSimulacion(): Simulacion | null {
  try {
    const raw = sessionStorage.getItem(KEY_SIMULACION)
    return raw ? (JSON.parse(raw) as Simulacion) : null
  } catch {
    return null
  }
}

export function borrarSimulacion() {
  try {
    sessionStorage.removeItem(KEY_SIMULACION)
  } catch {}
}

/* ---- Documentos: se piden al solicitar y se revisan solos ---- */

export const RENTA = "Declaración de renta"

export const documentosCredito = (ocupacion: string) => [
  "Cédula de ciudadanía",
  ocupacion === "pensionado"
    ? "Certificado de pensión"
    : ocupacion === "independiente"
      ? "Certificado de ingresos"
      : "Certificado laboral",
  "Extractos de 3 meses",
]

/**
 * Revisión automática (tipo, legibilidad, vigencia y titular). En la demostración se decide
 * por el nombre del archivo: «vencido», «ilegible» u «otra persona» se rechazan.
 */
export function revisarDocumento(archivo: string): string | undefined {
  const n = archivo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  if (!/\.(pdf|jpe?g|png)$/.test(n))
    return "Sube un PDF o una foto (JPG o PNG)."
  if (/vencid/.test(n))
    return "El documento tiene más de 30 días. Sube uno de este mes."
  if (/ilegible|borros/.test(n))
    return "No se lee bien. Sube una copia más clara."
  if (/otra|otro|tercero/.test(n))
    return "El documento no está a tu nombre. Sube el tuyo."
}

/* Borrador (flujo 10): la solicitud incompleta queda guardada y se le recuerda a la persona. */
export type BorradorCredito = { d: DatosCredito; paso: number }
const KEY_BORRADOR = "serrano:credito-borrador"
const sinBorrador = null as BorradorCredito | null
let cacheBorrador: { raw: string; b: BorradorCredito | null } = {
  raw: "",
  b: null,
}

function leerBorrador(): BorradorCredito | null {
  try {
    const raw = localStorage.getItem(KEY_BORRADOR) ?? ""
    if (raw !== cacheBorrador.raw) {
      cacheBorrador = {
        raw,
        b: raw ? (JSON.parse(raw) as BorradorCredito) : null,
      }
    }
    return cacheBorrador.b
  } catch {
    return sinBorrador
  }
}

export function useBorrador() {
  return useSyncExternalStore(subscribe, leerBorrador, () => sinBorrador)
}

export function guardarBorrador(b: BorradorCredito) {
  try {
    localStorage.setItem(KEY_BORRADOR, JSON.stringify(b))
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export function borrarBorrador() {
  try {
    localStorage.removeItem(KEY_BORRADOR)
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export function numeroSolicitud() {
  const d = new Date()
  const p = (n: number, l = 2) => String(n).padStart(l, "0")
  return `CR-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(
    Math.floor(Math.random() * 9000) + 1000,
    4
  )}`
}

export function guardarSolicitud(s: SolicitudCredito) {
  try {
    const actuales = leer()
    localStorage.setItem(KEY, JSON.stringify([s, ...actuales]))
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

/* Desistir (demostración): el cierre se guarda solo en este navegador. */
type Cierre = NonNullable<SolicitudCredito["cierre"]>
const KEY_CIERRES = "serrano:creditos-cierres"
let cacheCierres: { raw: string; mapa: Record<string, Cierre> } = {
  raw: "",
  mapa: {},
}
const sinCierres: Record<string, Cierre> = {}

function leerCierres(): Record<string, Cierre> {
  try {
    const raw = localStorage.getItem(KEY_CIERRES) ?? ""
    if (raw !== cacheCierres.raw) {
      cacheCierres = {
        raw,
        mapa: raw ? (JSON.parse(raw) as Record<string, Cierre>) : {},
      }
    }
    return cacheCierres.mapa
  } catch {
    return sinCierres
  }
}

/** La persona desiste: la solicitud queda cerrada con su motivo. */
export function desistirCredito(id: string, motivo: string) {
  try {
    localStorage.setItem(
      KEY_CIERRES,
      JSON.stringify({ ...leerCierres(), [id]: { fecha: "hoy", motivo } })
    )
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export const motivosDesistirCredito = [
  "Ya conseguí el crédito con otra entidad",
  "Ya no voy a comprar",
  "Prefiero esperar",
  "Otro motivo",
]

/** Solicitudes que todavía se pueden desistir. */
export const esActivaCredito = (e: EstadoCredito) =>
  e === "estudio" || e === "cambios" || e === "aprobada"

/** Datos que pide el asistente (tipo laxo para no depender del componente). */
export type DatosCredito = {
  monto: number
  plazo: string
  [k: string]: unknown
}
