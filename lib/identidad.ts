/* Verificación de cuenta e identidad (flujo 1 de docs/flujos-plataforma.md).
   Demostración: las cuentas viven en este navegador y los códigos y el proveedor de identidad se simulan.
   Se reemplaza por el servidor y por el proveedor externo cuando existan. */
import { leerSesion, type TipoCliente } from "@/lib/session"

export type EstadoCuenta = "pendiente" | "revision" | "activa"

export type Cuenta = {
  correo: string
  celular: string
  /** Cédula, C.E. o pasaporte de la persona; NIT de la empresa. */
  documento: string
  nombre: string
  tipo: TipoCliente
  /** Persona jurídica o constructora: se valida al representante legal y la Cámara de Comercio. */
  empresa: boolean
  estado: EstadoCuenta
  contactoVerificado: boolean
  intentos: number
  /** Momentos en que se enviaron códigos, para limitar los reenvíos. */
  envios: number[]
  codigos?: { correo: string; celular: string; vence: number }
  token?: { id: string; vence: number }
}

export const MAX_INTENTOS = 3
export const MAX_ENVIOS_HORA = 5
const MINUTOS_CODIGO = 10
/** Vigencia del token de identidad (supuesto: 12 meses, por confirmar con el proveedor). */
const MESES_TOKEN = 12

const KEY = "serrano:cuentas"

function leer(): Cuenta[] {
  try {
    const cuentas = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Cuenta[]
    /* Las cuentas guardadas antes con el tipo "inmobiliaria" son de constructora. */
    return cuentas.map((c) =>
      c.tipo === "propietario" ? c : { ...c, tipo: "constructora" }
    )
  } catch {
    return []
  }
}

export function guardarCuenta(cuenta: Cuenta) {
  try {
    const resto = leer().filter((c) => c.correo !== cuenta.correo)
    localStorage.setItem(KEY, JSON.stringify([...resto, cuenta]))
  } catch {}
  return cuenta
}

const soloLetrasNumeros = (v: string) => v.replace(/[^\da-z]/gi, "").toLowerCase()

export function buscarCuenta(correo: string) {
  const c = correo.trim().toLowerCase()
  return leer().find((x) => x.correo === c)
}

/**
 * Cuenta de quien tiene la sesión, o null sin sesión. Las sesiones anteriores a la verificación
 * no tienen cuenta guardada: quedan pendientes de identidad.
 */
export function cuentaDeSesion(): Cuenta | null {
  const s = leerSesion()
  if (!s.nombre) return null
  return (
    buscarCuenta(s.correo) ?? {
      correo: s.correo,
      celular: "",
      documento: "",
      nombre: s.nombre,
      tipo: s.tipo,
      empresa: s.tipo === "constructora",
      estado: "pendiente",
      contactoVerificado: true,
      intentos: 0,
      envios: [],
    }
  )
}

export const identidadVigente = (c: Cuenta) =>
  c.estado === "activa" && !!c.token && c.token.vence > Date.now()

/** Campo que ya pertenece a otra cuenta, si alguno. */
export function campoRepetido(d: {
  correo: string
  celular: string
  documento: string
}): "correo" | "celular" | "documento" | undefined {
  const cuentas = leer()
  if (cuentas.some((c) => c.correo === d.correo.trim().toLowerCase()))
    return "correo"
  if (cuentas.some((c) => soloLetrasNumeros(c.celular) === soloLetrasNumeros(d.celular)))
    return "celular"
  if (cuentas.some((c) => soloLetrasNumeros(c.documento) === soloLetrasNumeros(d.documento)))
    return "documento"
}

export const enviosRecientes = (c: Cuenta) =>
  c.envios.filter((t) => Date.now() - t < 3_600_000)

const codigo = () => String(Math.floor(100_000 + Math.random() * 900_000))

/** Envía (simula) un código al correo y otro al celular. Devuelve undefined si ya se llegó al límite por hora. */
export function enviarCodigos(cuenta: Cuenta): Cuenta | undefined {
  const envios = enviosRecientes(cuenta)
  if (envios.length >= MAX_ENVIOS_HORA) return
  return guardarCuenta({
    ...cuenta,
    envios: [...envios, Date.now()],
    codigos: {
      correo: codigo(),
      celular: codigo(),
      vence: Date.now() + MINUTOS_CODIGO * 60_000,
    },
  })
}

/** Resultado del proveedor de identidad (simulado): activa la cuenta, deja reintentar o la pasa a un asesor. */
export function resolverIdentidad(cuenta: Cuenta, aprobada: boolean): Cuenta {
  if (aprobada) {
    const vence = new Date()
    vence.setMonth(vence.getMonth() + MESES_TOKEN)
    return guardarCuenta({
      ...cuenta,
      estado: "activa",
      intentos: 0,
      token: { id: crypto.randomUUID(), vence: vence.getTime() },
    })
  }
  const intentos = cuenta.intentos + 1
  return guardarCuenta({
    ...cuenta,
    intentos,
    estado: intentos >= MAX_INTENTOS ? "revision" : "pendiente",
  })
}
