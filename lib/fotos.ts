/* Sesión de fotos con un fotógrafo de Serrano: opcional, siempre gratis y sin frenar la publicación.
   Al empezar, el área metropolitana de Bucaramanga; el administrador las cambia en Zonas geográficas.
   Demostración: lista fija; con el servidor llega de la configuración. */
const CIUDADES_CON_FOTOS = [
  "Bucaramanga",
  "Floridablanca",
  "Girón",
  "Piedecuesta",
]

/** Recibe «Girón» o «Girón, Santander». */
export const hayFotografo = (ciudad: string) =>
  CIUDADES_CON_FOTOS.includes(ciudad.split(",")[0].trim())

export type SesionFotos = {
  dia: "semana" | "sabado"
  jornada: "manana" | "tarde"
}

export const SESION_INICIAL: SesionFotos = { dia: "semana", jornada: "manana" }

/** «entre semana, en la mañana». */
export const textoSesion = (s: SesionFotos) =>
  `${s.dia === "semana" ? "entre semana" : "un sábado"}, en la ${s.jornada === "manana" ? "mañana" : "tarde"}`
