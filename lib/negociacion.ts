import { esDeCuenta, misOfertas, publicaciones } from "@/lib/ofertas"
import { leerSesion } from "@/lib/session"

/* Reglas de las ofertas (flujo 5). Demostración: se guardan en este navegador. */

/** Máximo de contraofertas por cada parte. */
export const MAX_CONTRAOFERTAS = 3

/** Inmuebles con el apartado (1 %) ya pagado: no reciben ofertas. */
const APARTADO_PAGADO = ["casa-conjunto-canaveral", "apartamento-provenza"]

const CLAVE_MIAS = "serrano:ofertas-mias"
const CLAVE_AVISAR = "serrano:avisar-libera"

const leer = (k: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "[]") as string[]
  } catch {
    return []
  }
}
const sumar = (k: string, id: string) => {
  try {
    const l = leer(k)
    if (!l.includes(id)) localStorage.setItem(k, JSON.stringify([...l, id]))
  } catch {}
}

/** Con el apartado pagado, la ficha lo dice y no recibe visitas ni ofertas. */
export const estaApartado = (id: string) => APARTADO_PAGADO.includes(id)

/** Ofertas de ejemplo con respuesta del vendedor y sin retirar ni desistir. La que solo está enviada no cuenta: con ella se prueba el formulario. */
const conRespuesta = (inmuebleId: string) =>
  misOfertas.some(
    (o) =>
      o.ofertableId === inmuebleId &&
      (o.estado === "contraoferta" || o.estado === "aceptada") &&
      !cerrada(o.id)
  )
const cerrada = (id: string) => {
  try {
    const m = (localStorage.getItem("serrano:avance") ?? "").split(",")
    return m.some(
      (x) =>
        x === `${id}:retirada` ||
        x === `${id}:cerrada` ||
        x.startsWith(`${id}:des`)
    )
  } catch {
    return false
  }
}

export type Bloqueo = "propio" | "apartado" | "abierta" | null

/** ¿Puede ofertar? El dueño no oferta por lo suyo, el apartado pagado cierra el inmueble y solo cabe una oferta abierta por persona. */
export function bloqueoOferta(inmuebleId: string): Bloqueo {
  const { tipo } = leerSesion()
  if (publicaciones.some((p) => p.id === inmuebleId && esDeCuenta(p, tipo)))
    return "propio"
  if (estaApartado(inmuebleId)) return "apartado"
  if (leer(CLAVE_MIAS).includes(inmuebleId) || conRespuesta(inmuebleId))
    return "abierta"
  return null
}

export const guardarOfertaMia = (id: string) => sumar(CLAVE_MIAS, id)
/** Al retirar la oferta se puede hacer otra. */
export function quitarOfertaMia(id: string) {
  try {
    localStorage.setItem(
      CLAVE_MIAS,
      JSON.stringify(leer(CLAVE_MIAS).filter((x) => x !== id))
    )
  } catch {}
}
export const avisarSiSeLibera = (id: string) => sumar(CLAVE_AVISAR, id)
export const quiereAvisoLibera = (id: string) => leer(CLAVE_AVISAR).includes(id)
