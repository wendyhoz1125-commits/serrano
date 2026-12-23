/* Recorrido guiado de la plataforma: pasos y a quién ya se le mostró en este navegador. */

import type { TipoCliente } from "@/lib/session"

/** Cuentas que ya vieron o saltaron la bienvenida. */
const CLAVE = "serrano:recorrido"

export type Paso = {
  /** Opción del menú que se resalta (`data-recorrido` en el marco). */
  donde: string
  href: string
  titulo: string
  texto: string
}

export function pasosRecorrido(tipo: TipoCliente): Paso[] {
  return [
    {
      donde: "Comprar",
      href: "/plataforma/proyectos",
      titulo: "Comprar",
      texto:
        "Busca usados y proyectos. Filtra, guarda tus favoritos, pide una visita y haz tu oferta.",
    },
    {
      donde: "Mis ofertas",
      href: "/plataforma/mis-ofertas",
      titulo: "Mis ofertas",
      texto:
        "Sigue cada oferta que haces: si la aceptaron, si hay contraoferta y qué paso sigue.",
    },
    {
      donde: "Vender",
      href: "/plataforma/vender",
      titulo: "Vender",
      texto:
        tipo === "constructora"
          ? "Publica tus inmuebles y proyectos con sus fotos y documentos. Después revisa aquí sus ofertas, visitas y estadísticas."
          : "Publica tu inmueble con sus fotos y documentos. Después revisa aquí sus ofertas, visitas y estadísticas.",
    },
    {
      donde: "Agenda",
      href: "/plataforma/agenda",
      titulo: "Agenda",
      texto:
        "Todas tus visitas en un calendario: las que pediste y las que te pidieron. Confírmalas o propón otra hora.",
    },
    {
      donde: "Créditos",
      href: "/plataforma/creditos",
      titulo: "Créditos",
      texto:
        "Simula tu cuota, pide tu crédito y mira en qué va cada solicitud.",
    },
    {
      donde: "Seguros",
      href: "/plataforma/proteccion",
      titulo: "Seguros",
      texto: "Cotiza un seguro, compara las opciones y consulta tus pólizas.",
    },
    {
      donde: "Notificaciones",
      href: "/plataforma/perfil",
      titulo: "Notificaciones y perfil",
      texto:
        "Te avisamos cuando algo cambia o necesita tu respuesta. En Mi perfil actualizas tus datos.",
    },
    {
      donde: "ayuda",
      href: "/plataforma",
      titulo: "¿Quieres verlo otra vez?",
      texto:
        "Pulsa Ayuda, aquí arriba, y elige «Ver el recorrido». También puedes entrar al Centro de ayuda.",
    },
  ]
}

/** Pantallas sin formularios a medias: solo desde ellas el recorrido va abriendo cada sección. */
export const seccionesRecorrido = [
  "/plataforma",
  "/plataforma/proyectos",
  "/plataforma/ventas",
  "/plataforma/mis-ofertas",
  "/plataforma/vender",
  "/plataforma/agenda",
  "/plataforma/creditos",
  "/plataforma/proteccion",
  "/plataforma/notificaciones",
  "/plataforma/ayuda",
]

function leer(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]")
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export const recorridoVisto = (cuenta: string) => leer().includes(cuenta)

export function marcarRecorrido(cuenta: string) {
  if (recorridoVisto(cuenta)) return
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...leer(), cuenta]))
  } catch {}
}
