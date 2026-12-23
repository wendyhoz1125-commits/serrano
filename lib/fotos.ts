import { hora12, idx, minutos, nombreDia } from "@/lib/agenda"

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

export type SesionFotos = { dia: number; hora: string }

/* Agenda del fotógrafo encargado. El administrador la define en Publicaciones → Sesiones de fotos.
   Demostración: los mismos valores iniciales de `lib/sesiones.ts` del administrador. */
const AGENDA = {
  /** Lunes a viernes, sábado y domingo. */
  semana: ["9:00", "11:00", "14:00", "16:00"],
  sabado: ["9:00", "11:00"],
  /** Días que no atiende: el 16 es festivo. */
  cerrados: [16],
}
export const DURACION_SESION = "2 horas"

/** Horas que ya tomaron otros propietarios (no se ofrecen). */
const tomadas: Record<number, string[]> = {
  10: ["11:00"],
  12: ["9:00", "14:00"],
}

/** Horas libres del fotógrafo ese día, sin las que la persona ya pidió para otro inmueble. */
export function horasFotos(d: number, propias: SesionFotos[] = []) {
  if (d < 9 || d > 30 || idx(d) === 6 || AGENDA.cerrados.includes(d)) return []
  const ocupadas = [
    ...(tomadas[d] ?? []),
    ...propias.filter((s) => s.dia === d).map((s) => s.hora),
  ]
  return (idx(d) === 5 ? AGENDA.sabado : AGENDA.semana).filter(
    (h) => !ocupadas.some((o) => minutos(o) === minutos(h))
  )
}

/** «martes 10 de noviembre, 9:00 a. m.». */
export const textoSesion = (s: SesionFotos) =>
  `${nombreDia(s.dia)}, ${hora12(s.hora)}`
