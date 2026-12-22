/* Plazos de la plataforma: un solo lugar para que todas las pantallas digan lo mismo.
   Se reemplazan por los de la configuración del administrador (lámina 5.11) cuando haya servidor. */

export const PLAZOS = {
  /** Responder una contraoferta: días calendario. */
  contraoferta: "3 días",
  apartado: "3 días hábiles",
  promesa: "5 días hábiles",
  /** El saldo propio y los gastos, antes de la cita en la notaría. */
  saldo: "2 días hábiles antes de la firma",
  /** Lo que tarda un asesor en responder. */
  asesor: "2 días hábiles",
  /** Lo que tiene el dueño para responder una visita. */
  visita: "1 día hábil",
  recordatorioVisita: "un día y dos horas antes",
} as const

/** Lo que puede valer una oferta; lo elige quien la hace. Días calendario. */
export const VIGENCIAS = ["3 días", "5 días", "7 días", "10 días"] as const

/** Demostración: las ofertas nuevas salen el 8 de noviembre. */
export const venceEl = (vigencia: string) =>
  `${8 + parseInt(vigencia, 10)} de noviembre`
