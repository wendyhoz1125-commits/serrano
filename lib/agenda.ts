/* Datos de ejemplo de la agenda de visitas (los mismos de las láminas de Claude Design).
   Todo ocurre en noviembre de 2026; "hoy" es el domingo 8. Se reemplaza por la API real más adelante. */

export const MES = "Noviembre 2026"
export const HOY = 8
export const DIAS_CORTOS = [
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
  "Dom",
] as const
const DIAS_LARGOS = [
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
  "domingo",
]

/** Posición del día (lunes = 0). El 1 de noviembre de 2026 es domingo. */
export const idx = (d: number) => (d + 5) % 7

export const nombreDia = (d: number) =>
  `${DIAS_LARGOS[idx(d)]} ${d} de noviembre`
export const nombreCorto = (d: number) => `${DIAS_CORTOS[idx(d)]}. ${d} nov.`

/** "9:45" → "9:45 a. m." */
export function hora12(h: string) {
  const [hh, mm] = h.split(":").map(Number)
  if (hh === 12) return `12:${String(mm).padStart(2, "0")} p. m.`
  return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "p. m." : "a. m."}`
}

/** Minutos desde las 0:00. */
export const minutos = (h: string) => {
  const [hh, mm] = h.split(":").map(Number)
  return hh * 60 + mm
}

/* ---- Horarios que deja quien atiende ---- */

const SEMANA = [
  "9:00",
  "9:45",
  "10:30",
  "11:15",
  "14:00",
  "14:45",
  "15:30",
  "16:15",
]
const SABADO = ["9:00", "9:45", "10:30", "11:15"]

/** Horas ya tomadas por otras visitas (no se ofrecen). */
const tomadas: Record<number, string[]> = {
  10: ["9:45"],
  11: ["14:00"],
  12: ["15:30"],
  14: ["10:30", "11:15"],
}

/** Del 9 de noviembre en adelante, de lunes a sábado (aviso mínimo de 24 horas). */
export const hayHorarios = (d: number) => d >= 9 && d <= 30 && idx(d) !== 6

export function horasLibres(d: number) {
  if (!hayHorarios(d)) return []
  const base = idx(d) === 5 ? SABADO : SEMANA
  return base.filter((h) => !(tomadas[d] ?? []).includes(h))
}

/* ---- Visitas del usuario (las que atiende y las que hará) ---- */

export type TipoVisita = "atiendo" | "voy"
export type EstadoVisita = "confirmada" | "pendiente"

export type Visita = {
  id: string
  dia: number
  hora: string
  tipo: TipoVisita
  estado: EstadoVisita
  /** Quien pide (si atiendo) o inmueble (si voy). */
  quien: string
  iniciales: string
  inmueble: string
  inmuebleId?: string
  /** En un proyecto, la tipología que quiere conocer. */
  tipologia?: string
  personas: number
  mensaje?: string
  /** Visita del comprador con su pantalla de detalle. */
  detalle?: string
  /** Texto corto para el calendario. */
  corto: string
  /** Datos de quienes asisten, en las visitas pedidas desde este navegador. */
  asistentes?: DatosPersona[]
}

export const visitasIniciales: Visita[] = [
  {
    id: "v0",
    dia: 9,
    hora: "11:15",
    tipo: "voy",
    estado: "confirmada",
    quien: "Apartamento Cabecera",
    iniciales: "AC",
    inmueble: "Apartamento Cabecera",
    inmuebleId: "apartamento-cabecera",
    personas: 2,
    detalle: "vc-001",
    corto: "Apto.",
  },
  {
    id: "v1",
    dia: 10,
    hora: "9:45",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Paola Ruiz",
    iniciales: "PR",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 2,
    corto: "Paola",
  },
  {
    id: "r1",
    dia: 10,
    hora: "10:30",
    tipo: "atiendo",
    estado: "pendiente",
    quien: "Mariana Torres",
    iniciales: "MT",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 2,
    mensaje:
      "Voy con mi pareja. Nos interesa ver el jardín interior y la zona de garaje.",
    corto: "Mariana",
  },
  {
    id: "r2",
    dia: 11,
    hora: "14:00",
    tipo: "atiendo",
    estado: "pendiente",
    quien: "Andrés Martínez",
    iniciales: "AM",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 1,
    corto: "Andrés",
  },
  {
    id: "v3",
    dia: 12,
    hora: "15:30",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Sergio Vélez",
    iniciales: "SV",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 1,
    corto: "Sergio",
  },
  {
    id: "v4",
    dia: 13,
    hora: "16:15",
    tipo: "voy",
    estado: "pendiente",
    quien: "Casa Los Cámbulos",
    iniciales: "CL",
    inmueble: "Casa Los Cámbulos",
    inmuebleId: "casa-los-cambulos",
    personas: 2,
    detalle: "vc-002",
    corto: "Cámbulos",
  },
  {
    id: "v5",
    dia: 14,
    hora: "10:30",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Daniela Pardo",
    iniciales: "DP",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 2,
    corto: "Daniela",
  },
  {
    id: "r3",
    dia: 14,
    hora: "11:15",
    tipo: "atiendo",
    estado: "pendiente",
    quien: "Laura Gómez",
    iniciales: "LG",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 3,
    mensaje: "Vamos con mi papá, que es quien decide.",
    corto: "Laura",
  },
  {
    id: "v6",
    dia: 17,
    hora: "9:00",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Luis Parra",
    iniciales: "LP",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 1,
    corto: "Luis",
  },
  {
    id: "v7",
    dia: 19,
    hora: "14:00",
    tipo: "voy",
    estado: "confirmada",
    quien: "Parque Cañaveral",
    iniciales: "PC",
    inmueble: "Parque Cañaveral",
    personas: 2,
    inmuebleId: "parque-canaveral",
    detalle: "vc-004",
    corto: "Parque",
  },
  {
    id: "v8",
    dia: 21,
    hora: "10:30",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Natalia Cruz",
    iniciales: "NC",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 1,
    corto: "Natalia",
  },
  {
    id: "v9",
    dia: 21,
    hora: "11:15",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Julián Rojas",
    iniciales: "JR",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 1,
    corto: "Julián",
  },
  {
    id: "v10",
    dia: 21,
    hora: "15:00",
    tipo: "atiendo",
    estado: "confirmada",
    quien: "Marta Salazar",
    iniciales: "MS",
    inmueble: "Casa Terrazas de Ruitoque",
    personas: 2,
    corto: "Marta",
  },
]

/** Quien atiende como constructora recibe las visitas en su proyecto. */
export const visitaDeCuenta = (v: Visita, constructora: boolean): Visita =>
  constructora && v.tipo === "atiendo"
    ? {
        ...v,
        inmueble: "Reserva de Piedecuesta",
        tipologia: "Tipo A",
        mensaje: v.mensaje && "Nos interesa ver el apartamento modelo.",
      }
    : v

export const getVisita = (id: string) =>
  visitasIniciales.find((v) => v.id === id)

/** Solicitudes por responder (las que atiendo y están pendientes). */
export const solicitudes = visitasIniciales.filter(
  (v) => v.tipo === "atiendo" && v.estado === "pendiente"
)

/* ---- Visitas del comprador: estados de una solicitud ---- */

export type VisitaComprador =
  | {
      id: string
      estado: "confirmada"
      inmuebleId: string
      dia: number
      hora: string
      personas: number
    }
  | {
      id: string
      estado: "propuesta"
      inmuebleId: string
      dia: number
      hora: string
      personas: number
      opciones: { dia: number; hora: string }[]
      mensaje: string
    }
  | {
      id: string
      estado: "rechazada"
      inmuebleId: string
      dia: number
      hora: string
      personas: number
      mensaje: string
    }

export const visitasComprador: VisitaComprador[] = [
  {
    id: "vc-001",
    estado: "confirmada",
    inmuebleId: "apartamento-cabecera",
    dia: 9,
    hora: "11:15",
    personas: 2,
  },
  {
    id: "vc-002",
    estado: "propuesta",
    inmuebleId: "casa-los-cambulos",
    dia: 13,
    hora: "16:15",
    personas: 2,
    opciones: [
      { dia: 11, hora: "9:45" },
      { dia: 11, hora: "14:00" },
    ],
    mensaje: "Ese día a esa hora no puedo. ¿Te sirve el miércoles?",
  },
  {
    id: "vc-003",
    estado: "rechazada",
    inmuebleId: "casa-los-cambulos",
    dia: 10,
    hora: "10:30",
    personas: 2,
    mensaje:
      "Esa semana estaré de viaje. Puedes pedir una visita desde el lunes 23.",
  },
  {
    id: "vc-004",
    estado: "confirmada",
    inmuebleId: "parque-canaveral",
    dia: 19,
    hora: "14:00",
    personas: 2,
  },
]

export const getVisitaComprador = (id: string) =>
  visitasComprador.find((v) => v.id === id)

/* ---- Visita pedida desde el sitio sin sesión: queda guardada hasta que la persona entre o se registre ---- */

export const CLAVE_AGENDA_PENDIENTE = "serrano:agenda-pendiente"

export type DatosPersona = {
  nombre: string
  correo: string
  identificacion: string
  telefono: string
}

export type AgendaPendiente = {
  id: string
  dia: number
  hora: string
  /** En un proyecto, la tipología que quiere conocer. */
  tipologia?: string
}

/** En un proyecto se elige qué tipología conocer; esta opción las abarca todas. */
export const TODAS_TIPOLOGIAS = "Todas las tipologías"

/* ---- Visitas que la persona pidió en este navegador (demo sin servidor) ---- */

export const CLAVE_VISITAS = "serrano:visitas"

export function leerVisitas(): Visita[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_VISITAS) ?? "[]") as Visita[]
  } catch {
    return []
  }
}

export function guardarVisita(v: Visita) {
  try {
    const otras = leerVisitas().filter((x) => x.id !== v.id)
    localStorage.setItem(CLAVE_VISITAS, JSON.stringify([...otras, v]))
  } catch {}
}

/* ---- Quiénes asisten a una visita ---- */

const ACOMPANANTES: DatosPersona[] = [
  {
    nombre: "Andrés Gómez",
    correo: "andres.gomez@correo.com",
    identificacion: "1.098.456.231",
    telefono: "310 456 7821",
  },
  {
    nombre: "Laura Mejía",
    correo: "laura.mejia@correo.com",
    identificacion: "63.512.904",
    telefono: "315 220 4408",
  },
  {
    nombre: "Carlos Pardo",
    correo: "carlos.pardo@correo.com",
    identificacion: "91.340.772",
    telefono: "320 118 9034",
  },
]

/**
 * Datos de quien agenda y de sus acompañantes (la primera persona es quien agenda).
 * Son datos de ejemplo hasta que los entregue la API.
 */
export function asistentes(quien: string, n: number): DatosPersona[] {
  const correo = `${quien
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, ".")
    .replace(/^\.|\.$/g, "")}@correo.com`
  const h = [...quien].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0
  const primera: DatosPersona = {
    nombre: quien,
    correo,
    identificacion: `1.0${(h % 90) + 10}.${String((h % 900) + 100)}.${String(((h * 7) % 900) + 100)}`,
    telefono: `30${h % 10} ${String(((h * 3) % 900) + 100)} ${String(((h * 11) % 9000) + 1000)}`,
  }
  return [primera, ...ACOMPANANTES.slice(0, Math.max(0, n - 1))]
}

/* ---- Reglas de las visitas (flujo 4) ---- */

/** Inmuebles cuyo dueño muestra la visita; en el resto (y en proyectos) atiende el asesor. */
const DUENO_ATIENDE = ["casa-los-cambulos", "apartamento-cabecera"]
export const atiendeDueno = (inmuebleId: string) =>
  DUENO_ATIENDE.includes(inmuebleId)

/** Demostración: el asesor tiene la agenda llena desde las 2:00 p. m. */
export const asesorLibre = (_dia: number, hora: string) =>
  minutos(hora) < 14 * 60

export type ResultadoVisita = "solicitada" | "confirmada" | "propuesta"

/** Dueño que atiende: queda solicitada. Si no, el asesor confirma sola o propone las 3 horas libres más cercanas. */
export function resultadoVisita(
  inmuebleId: string,
  dia: number,
  hora: string
): ResultadoVisita {
  if (atiendeDueno(inmuebleId)) return "solicitada"
  return asesorLibre(dia, hora) ? "confirmada" : "propuesta"
}

export type Opcion = { dia: number; hora: string }

export function horasCercanas(dia: number, hora: string, n = 3): Opcion[] {
  const base = dia * 1440 + minutos(hora)
  const todas: Opcion[] = []
  for (let d = dia; d <= 30; d++)
    for (const h of horasLibres(d))
      if (asesorLibre(d, h)) todas.push({ dia: d, hora: h })
  return todas
    .sort(
      (a, b) =>
        Math.abs(a.dia * 1440 + minutos(a.hora) - base) -
        Math.abs(b.dia * 1440 + minutos(b.hora) - base)
    )
    .slice(0, n)
    .sort(
      (a, b) =>
        a.dia * 1440 + minutos(a.hora) - (b.dia * 1440 + minutos(b.hora))
    )
}

/* Las visitas de ejemplo que la persona canceló en este navegador. */
const CLAVE_CANCELADAS = "serrano:visitas-canceladas"
const leerCanceladas = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CANCELADAS) ?? "[]")
  } catch {
    return []
  }
}

/** Toda la agenda: las de ejemplo que siguen en pie y las pedidas en este navegador. */
export function leerAgenda(constructora = false): Visita[] {
  const canceladas = leerCanceladas()
  return [
    ...visitasIniciales
      .filter(
        (v) =>
          !canceladas.includes(v.id) && (!constructora || v.tipo === "atiendo")
      )
      .map((v) => visitaDeCuenta(v, constructora)),
    ...leerVisitas(),
  ]
}

/** Solo una visita abierta por inmueble: se busca en toda la agenda. */
export const visitaAbierta = (inmuebleId: string) =>
  leerAgenda().find(
    (v) => v.tipo === "voy" && v.inmuebleId === inmuebleId && v.dia >= HOY
  )

export function quitarVisita(id: string) {
  try {
    if (getVisita(id))
      localStorage.setItem(
        CLAVE_CANCELADAS,
        JSON.stringify([...leerCanceladas(), id])
      )
    localStorage.setItem(
      CLAVE_VISITAS,
      JSON.stringify(leerVisitas().filter((x) => x.id !== id))
    )
  } catch {}
}

/** Cancelar o cambiar la hora es gratis hasta 2 horas antes. */
export const MINUTOS_AVISO = 120
/** En la demostración "ahora" es hoy a las 10:00 a. m. */
const AHORA = HOY * 1440 + 10 * 60
export const minutosHasta = (dia: number, hora: string) =>
  dia * 1440 + minutos(hora) - AHORA

const CLAVE_FALTAS = "serrano:inasistencias"
export const leerInasistencias = () => {
  try {
    return Number(localStorage.getItem(CLAVE_FALTAS) ?? 0)
  } catch {
    return 0
  }
}
export function registrarInasistencia() {
  try {
    localStorage.setItem(CLAVE_FALTAS, String(leerInasistencias() + 1))
  } catch {}
}
/** Con 2 inasistencias, cada cita nueva se confirma con un código. */
export const exigeCodigo = () => leerInasistencias() >= 2
export const CODIGO_VISITA = "482913"

const CLAVE_AVISAR = "serrano:avisar-horarios"
export function avisarHorarios(inmuebleId: string) {
  try {
    const l = JSON.parse(localStorage.getItem(CLAVE_AVISAR) ?? "[]") as string[]
    if (!l.includes(inmuebleId))
      localStorage.setItem(CLAVE_AVISAR, JSON.stringify([...l, inmuebleId]))
  } catch {}
}
export const quiereAviso = (inmuebleId: string) => {
  try {
    return (
      JSON.parse(localStorage.getItem(CLAVE_AVISAR) ?? "[]") as string[]
    ).includes(inmuebleId)
  } catch {
    return false
  }
}
