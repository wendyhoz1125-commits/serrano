"use client"

import { useMemo, useSyncExternalStore } from "react"

import { leerAgenda, HOY, quitarVisita } from "@/lib/agenda"
import {
  cerrarOferta,
  claveVenta,
  conRespuestas,
  useMarcas,
} from "@/lib/avance"
import { textoSesion, type SesionFotos } from "@/lib/fotos"
import {
  esDeCuenta,
  getPublicacion,
  publicaciones,
  type Publicacion,
} from "@/lib/ofertas"
import { leerSesion, useCorreo, useTipoCliente } from "@/lib/session"

/* Cambios de cada publicación (firmar, ocultar, retirar, renovar, sesión de fotos) y su historial.
   Demostración: se guardan en este navegador; con el servidor se guardan en la cuenta. */
type Estado = Publicacion["estado"]
export type Cambio = { que: string; quien: string; cuando: number }
/** Bloque de «Estado»: título y pares etiqueta-valor. */
export type Seccion = { titulo: string; items: [string, string][] }
/** Una publicación hecha en este navegador, con lo que necesita su contrato. */
export type Creada = Publicacion & {
  /** Comisión acordada (fracción del precio, sin IVA). */
  porcentaje: number
  /** Los demás dueños, si los hay: todos firman el contrato. Al crear no se piden. */
  otrosDuenos: string[]
  secciones: Seccion[]
  /** Ya firmó quien publica; faltan los demás dueños. */
  firmaste?: boolean
  /** Pasó el plazo sin todas las firmas. */
  firmaVencida?: boolean
  /** Correo de la cuenta que la hizo. */
  de?: string
}
type Datos = {
  creadas: Creada[]
  estados: Record<string, Estado>
  /** Días que le quedan al contrato de corretaje. */
  dias: Record<string, number>
  historial: Record<string, Cambio[]>
  /** Sesiones de fotos pedidas. */
  fotos: Record<string, SesionFotos>
  /** Al ocultarlas o retirarlas se cancelaron sus visitas. */
  sinVisitas: Record<string, boolean>
}

/** El contrato de corretaje dura 6 meses. */
export const DIAS_CONTRATO = 180
/** Se avisa 30, 15 y 5 días antes de que venza. */
export const AVISO_DIAS = 30

const KEY = "serrano:publicaciones"
const VACIO: Datos = {
  creadas: [],
  estados: {},
  dias: {},
  historial: {},
  fotos: {},
  sinVisitas: {},
}
let cache: { raw: string | null; datos: Datos } = { raw: null, datos: VACIO }

function leer(): Datos {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === cache.raw) return cache.datos
    const datos: Datos = raw ? { ...VACIO, ...JSON.parse(raw) } : VACIO
    /* Las sesiones de antes de la agenda no tenían día ni hora: no cuentan. */
    datos.fotos = Object.fromEntries(
      Object.entries(datos.fotos).filter(([, s]) => typeof s.dia === "number")
    )
    cache = { raw, datos }
    return cache.datos
  } catch {
    return VACIO
  }
}

function cambiar(fn: (d: Datos) => void) {
  const d: Datos = JSON.parse(JSON.stringify(leer()))
  fn(d)
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {}
  window.dispatchEvent(new Event("serrano:publicaciones"))
}

function anotar(d: Datos, id: string, que: string) {
  const quien = leerSesion().nombre || "Tú"
  ;(d.historial[id] ??= []).unshift({ que, quien, cuando: Date.now() })
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:publicaciones", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:publicaciones", cb)
  }
}

export const usePubCambios = () =>
  useSyncExternalStore(subscribe, leer, () => VACIO)

/* ---- Publicaciones hechas en este navegador ---- */

/** Queda guardada desde que se envía: aparece en Mis inmuebles aunque se cierre la página. */
export function crearPub(
  p: Pick<
    Creada,
    | "nombre"
    | "ciudad"
    | "precio"
    | "precioDesde"
    | "tipo"
    | "porcentaje"
    | "otrosDuenos"
    | "exclusiva"
    | "secciones"
  >,
  fotos?: SesionFotos | null
) {
  const id = `creada-${Date.now()}`
  cambiar((d) => {
    d.creadas.push({
      ...p,
      id,
      de: leerSesion().correo,
      tone: (d.creadas.length % 5) + 1,
      estado: "En validación",
      texto: "",
      ofertas: [],
    })
    if (fotos) d.fotos[id] = fotos
    anotar(d, id, "Envió la publicación")
  })
  return id
}

/** Terminó la validación automática de lo que estaba en cola. Con `id`, la de una publicación en ajustes que se corrigió. */
export function terminarValidacion(id?: string) {
  const corregida = getPublicacion(id ?? "")
  if (corregida && estadoDe(corregida, leer()) === "Cambios solicitados")
    return cambiar((d) => {
      d.estados[corregida.id] = "Firma de contrato"
      anotar(d, corregida.id, "Corrigió los ajustes y pasó la validación")
    })
  if (!leer().creadas.some((c) => estadoDe(c, leer()) === "En validación"))
    return
  cambiar((d) => {
    for (const c of d.creadas)
      if (estadoDe(c, d) === "En validación") {
        d.estados[c.id] = "Firma de contrato"
        anotar(d, c.id, "Pasó la validación automática")
      }
  })
}

export function eliminarCreada(id: string) {
  cambiar((d) => {
    d.creadas = d.creadas.filter((c) => c.id !== id)
  })
}

/** Firma quien publica. Si hay más dueños, se publica cuando firmen todos. */
export function firmarContrato(id: string) {
  const c = leer().creadas.find((x) => x.id === id)
  if (!c?.otrosDuenos.length) return firmarPub(id)
  cambiar((d) => {
    for (const x of d.creadas) if (x.id === id) x.firmaste = true
    anotar(d, id, "Firmó el contrato; faltan los demás dueños")
  })
}

/** No firmaron todos en el plazo: vuelve a borrador con sus datos. */
export function vencerFirma(id: string) {
  cambiar((d) => {
    d.estados[id] = "Borrador"
    for (const x of d.creadas)
      if (x.id === id) {
        x.firmaste = false
        x.firmaVencida = true
      }
    anotar(d, id, "Venció el plazo para firmar y volvió a borrador")
  })
}

export function regenerarContrato(id: string) {
  cambiar((d) => {
    d.estados[id] = "Firma de contrato"
    for (const x of d.creadas) if (x.id === id) x.firmaVencida = false
    anotar(d, id, "Generó el contrato de nuevo")
  })
}

/* ---- La lista con lo que cambió ---- */

const estadoDe = (p: Publicacion, d: Datos) => d.estados[p.id] ?? p.estado

function textoDe(p: Publicacion, estado: Estado, c?: Creada) {
  if (c) {
    if (estado === "En validación")
      return "Enviado hoy. Estamos validando los documentos: suele tardar unos minutos."
    if (estado === "Firma de contrato")
      return c.firmaste
        ? "Ya firmaste. Faltan las firmas de los demás dueños."
        : "Pasó la validación. Firma el contrato de corretaje y queda publicado."
    if (estado === "Borrador" && c.firmaVencida)
      return "No firmaron todos a tiempo. Genera el contrato de nuevo."
  }
  if (estado === "Publicado" && p.estado !== "Publicado")
    return p.estado === "Vencida"
      ? "Contrato renovado: vuelve a estar en línea."
      : "En línea desde hoy."
  if (estado === "Borrador" && p.estado !== "Borrador")
    return "Volvió a borrador. Tus datos siguen guardados."
  if (estado === "Firma de contrato" && p.estado === "Cambios solicitados")
    return "Corregiste los ajustes. Firma el contrato de corretaje y queda publicado."
  return p.texto
}

/** La publicación como va: firmas, cambios de estado y respuestas a las ofertas. */
function alDia(p: Publicacion, d: Datos, marcas: string[]): Publicacion {
  const estado = estadoDe(p, d)
  return conRespuestas(
    {
      ...p,
      estado,
      texto: textoDe(p, estado, "secciones" in p ? (p as Creada) : undefined),
      contratoDias: d.dias[p.id] ?? p.contratoDias,
      visitas: d.sinVisitas[p.id] ? 0 : p.visitas,
    },
    marcas
  )
}

/** Todas las publicaciones de la cuenta: primero las nuevas. */
export function usePublicaciones() {
  const tipo = useTipoCliente()
  const correo = useCorreo()
  const todas = useTodas()
  return useMemo(
    () =>
      todas.filter((p) =>
        "secciones" in p
          ? !(p as Creada).de || (p as Creada).de === correo
          : esDeCuenta(p, tipo)
      ),
    [todas, tipo, correo]
  )
}

function useTodas() {
  const d = usePubCambios()
  const marcas = useMarcas().join(",")
  return useMemo(
    () =>
      [...[...d.creadas].reverse(), ...publicaciones].map((p) =>
        alDia(p, d, marcas.split(","))
      ),
    [d, marcas]
  )
}

/** Una publicación al día; con `creada` si se hizo en este navegador. */
export function usePublicacion(id: string) {
  const d = usePubCambios()
  const p = useTodas().find((x) => x.id === id)
  return { p, creada: d.creadas.find((x) => x.id === id) }
}

/** Pantallas de una publicación: las nuevas comparten una ruta y llevan su número. */
export const rutaPub = (que: "estado" | "contrato", id: string) =>
  id.startsWith("creada-")
    ? `/plataforma/vender/${que}/creada?id=${id}`
    : `/plataforma/vender/${que}/${id}`

/** La firma del contrato publica de inmediato. */
export function firmarPub(id: string) {
  cambiar((d) => {
    d.estados[id] = "Publicado"
    d.dias[id] = DIAS_CONTRATO
    anotar(d, id, "Firmó el contrato y quedó publicado")
  })
}

/** Mientras se valida, el dueño puede volver a editar. */
export function volverABorrador(id: string) {
  cambiar((d) => {
    d.estados[id] = "Borrador"
    anotar(d, id, "Volvió a borrador")
  })
}

export function pedirFotos(id: string, s: SesionFotos) {
  cambiar((d) => {
    anotar(
      d,
      id,
      `${d.fotos[id] ? "Cambió la sesión de fotos al" : "Agendó la sesión de fotos el"} ${textoSesion(s)}`
    )
    d.fotos[id] = s
  })
}

export function cancelarFotos(id: string) {
  cambiar((d) => {
    delete d.fotos[id]
    anotar(d, id, "Canceló la sesión de fotos")
  })
}

const ofertasAbiertas = (p: Publicacion) =>
  p.ofertas.filter((o) => o.estado === "nueva" || o.estado === "contraoferta")

/** Visitas y ofertas que se cierran si la publicación sale de la web. */
export const abiertasDe = (p: Publicacion) =>
  ofertasAbiertas(p).length + (p.visitas ?? 0)

/** Sale de la web: las visitas y ofertas abiertas se cierran solas y se avisa a cada persona. */
function sacarDeLaWeb(p: Publicacion, estado: Estado, que: string) {
  const n = abiertasDe(p)
  for (const o of ofertasAbiertas(p)) cerrarOferta(claveVenta(p.id, o.id))
  for (const v of leerAgenda(p.tipo === "proyecto"))
    if (v.tipo === "atiendo" && v.dia >= HOY && v.inmueble === p.nombre)
      quitarVisita(v.id)
  cambiar((d) => {
    d.estados[p.id] = estado
    d.sinVisitas[p.id] = true
    anotar(
      d,
      p.id,
      n
        ? `${que} y cerró ${n} ${n === 1 ? "visita u oferta abierta" : "visitas y ofertas abiertas"}; avisamos a cada persona`
        : que
    )
  })
}

/** Ocultar es temporal: el contrato sigue vigente. */
export const ocultarPub = (p: Publicacion) =>
  sacarDeLaWeb(p, "Oculta", "Ocultó la publicación")

export function mostrarPub(id: string) {
  cambiar((d) => {
    d.estados[id] = "Publicado"
    anotar(d, id, "Volvió a mostrar la publicación")
  })
}

/** Retirar termina el contrato. */
export const retirarPub = (p: Publicacion) =>
  sacarDeLaWeb(p, "Retirada", "Retiró la publicación")

export function renovarPub(id: string, vencida = false) {
  cambiar((d) => {
    d.dias[id] = DIAS_CONTRATO
    if (vencida || d.estados[id] === "Vencida") d.estados[id] = "Publicado"
    anotar(d, id, "Renovó el contrato por 6 meses con firma digital")
  })
}

export const fechaCambio = (t: number) =>
  new Date(t).toLocaleString("es-CO", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  })
