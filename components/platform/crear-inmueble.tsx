"use client"

import Link from "@/components/site/link"
import {
  BriefcaseBusiness,
  Building2,
  Check,
  Download,
  EllipsisVertical,
  FileText,
  Home,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Store,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Photo } from "@/components/photo"
import {
  BackLink,
  MoneyInput,
  Opcional,
  PageHead,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, Input, Label, Select } from "@/components/ui/input"
import { COMISIONES, NOTARIALES, RETENCION } from "@/lib/gastos"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { PublicarFinal } from "@/components/platform/publicar-final"
import { PedirFotos } from "@/components/platform/sesion-fotos"
import { formatCOP } from "@/lib/format"
import { hayFotografo, textoSesion, type SesionFotos } from "@/lib/fotos"
import {
  comision,
  correoValido,
  IVA,
  matriculaPublicada,
  precioReferencia,
  validarDocumento,
  zonaDe,
} from "@/lib/publicar"
import { crearPub } from "@/lib/publicaciones"
import { leerSesion, useTipoCliente } from "@/lib/session"
import { cn } from "@/lib/utils"

const pasos = [
  "Inmueble",
  "Precio y disponibilidad",
  "Contacto y propietario",
  "Documentos y fotos",
  "Resumen",
]
const PODER = "Poder del propietario"
export const textarea =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground outline-none transition-[border-color,box-shadow] hover:border-primary focus:border-primary focus:ring-[3px] focus:ring-ring/40 aria-invalid:border-destructive"

const tipos = [
  { v: "Casa", Icon: Home },
  { v: "Apartamento", Icon: Building2 },
  {
    v: "Lote",
    Icon: ({ className }: { className?: string }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={className}
      >
        <path d="M3 20h18" />
        <path d="M5 20V9l7-5 7 5v11" />
        <path d="M9 20v-5h6v5" strokeDasharray="2 3" />
      </svg>
    ),
  },
  { v: "Local comercial", Icon: Store },
  { v: "Oficina", Icon: BriefcaseBusiness },
] as const

const zonaSocial = [
  "Piscina",
  "Gimnasio",
  "Salón social",
  "Zona BBQ",
  "Parque infantil",
  "Cancha deportiva",
  "Turco o sauna",
  "Portería 24 h",
]

const documentos = [
  ["Certificado de tradición y libertad", "No mayor a 30 días · PDF"],
  [
    "Última escritura pública de adquisición",
    "Las páginas de identificación del inmueble · PDF",
  ],
  ["Fotocopia de la cédula del propietario", "Por ambos lados · PDF o foto"],
  ["Último recibo de impuesto predial", "El del último año · PDF"],
  [
    "Último recibo de administración",
    "Solo si está en conjunto o edificio · PDF",
  ],
] as const

export const diasSemana = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
]

/** Horas en minutos desde las 6:00 hasta las 20:00, cada 30 min. */
export const horas = Array.from({ length: 29 }, (_, i) => 360 + i * 30)
export function hora(min: number) {
  const h24 = Math.floor(min / 60)
  const m = String(min % 60).padStart(2, "0")
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${m} ${h24 < 12 ? "a. m." : "p. m."}`
}

export type Dia = { nombre: string; on: boolean; desde: number; hasta: number }

export function Contador({
  id,
  value,
  onChange,
  label,
}: {
  id: string
  value: number
  onChange: (n: number) => void
  label: string
}) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="flex h-9 items-center overflow-hidden rounded-lg border border-input bg-background"
    >
      <button
        type="button"
        aria-label={`Menos ${label.toLowerCase()}`}
        onClick={() => onChange(Math.max(0, value - 1))}
        className="flex h-full w-10 cursor-pointer items-center justify-center bg-muted hover:bg-accent"
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <b className="flex-1 text-center" aria-live="polite">
        {value}
      </b>
      <button
        type="button"
        aria-label={`Más ${label.toLowerCase()}`}
        onClick={() => onChange(Math.min(20, value + 1))}
        className="flex h-full w-10 cursor-pointer items-center justify-center bg-muted hover:bg-accent"
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  )
}

export function Segmentado<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: readonly T[]
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap self-start rounded-[10px] border border-border bg-background p-1"
    >
      {options.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "cursor-pointer rounded-[7px] px-[18px] py-2 font-semibold text-muted-foreground hover:bg-accent hover:text-primary",
            value === v &&
              "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
          )}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

export function Ayuda({ children }: { children: React.ReactNode }) {
  return <span className="text-[14px] text-muted-foreground">{children}</span>
}

export function Resumen({
  titulo,
  paso,
  ir,
  children,
}: {
  titulo: string
  paso: number
  ir: (p: number) => void
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border px-5 py-[18px]">
      <div className="flex items-center justify-between gap-3">
        <b className="text-lg">{titulo}</b>
        <button
          type="button"
          onClick={() => ir(paso)}
          className="cursor-pointer font-semibold underline underline-offset-4"
        >
          Editar
        </button>
      </div>
      {children}
    </div>
  )
}

export function Datos({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

const g3 =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]"
const g2 =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]"

const pct = (n: number) =>
  (n * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })
const AÑO_ACTUAL = new Date().getFullYear()

export function CrearInmueble({
  editar,
  observaciones,
  validadoEl,
}: {
  /** Si se edita algo ya creado: cambia el título y se puede cancelar o regresar. */
  editar?: "inmueble" | "proyecto"
  /** Ajustes que encontró la validación: se muestran arriba y en el paso al que corresponden. */
  observaciones?: { paso: number; texto: string }[]
  validadoEl?: string
}) {
  const [paso, setPaso] = useState(0)
  const [enviado, setEnviado] = useState(false)
  /* Número con el que quedó guardada la publicación nueva. */
  const [idNueva, setIdNueva] = useState("")
  const [error, setError] = useState("")

  // 1 · Información del inmueble
  const [matricula, setMatricula] = useState(editar ? "300-999999" : "")
  const [tipo, setTipo] = useState("Apartamento")
  const [estado, setEstado] = useState<"Usado" | "Nuevo">("Usado")
  const [ciudad, setCiudad] = useState("Bucaramanga, Santander")
  const [comuna, setComuna] = useState("")
  const [barrio, setBarrio] = useState("Cabecera del Llano")
  const [conjunto, setConjunto] = useState("Torres de Cabecera")
  const [direccion, setDireccion] = useState("Carrera 33 #45-20")
  const [numero, setNumero] = useState("804")
  const [estrato, setEstrato] = useState("5")
  const [piso, setPiso] = useState("8")
  const [ascensor, setAscensor] = useState<"Sí" | "No">("Sí")
  const [vista, setVista] = useState("")
  const [areaP, setAreaP] = useState("")
  const [areaC, setAreaC] = useState("120")
  const [areaL, setAreaL] = useState("")
  const [hab, setHab] = useState(3)
  const [banos, setBanos] = useState(2)
  const [parq, setParq] = useState(2)
  const [deposito, setDeposito] = useState<"Sí" | "No">("Sí")
  const [anio, setAnio] = useState("2015")
  const [zona, setZona] = useState<string[]>(["Gimnasio", "Zona BBQ"])

  // 2 · Información financiera y disponibilidad
  const [admin, setAdmin] = useState(420_000)
  const [venta, setVenta] = useState(890_000_000)
  const [gravamen, setGravamen] = useState("Libre de deuda")
  const [entidad, setEntidad] = useState("")
  const [deuda, setDeuda] = useState(0)
  const [disponibilidad, setDisponibilidad] = useState(
    "Habitado por el propietario"
  )
  const [canon, setCanon] = useState(0)
  const [entrega, setEntrega] = useState("")
  const tipoCuenta = useTipoCliente()
  /* La zona la define el servidor por geolocalización; en la demostración, lo que se escribe. */
  const zonaInmueble = zonaDe(barrio, direccion)
  const minima = COMISIONES[tipoCuenta][zonaInmueble]
  const [mayor, setMayor] = useState("")
  const [atiendeVisitas, setAtiendeVisitas] = useState<"Sí" | "No">("Sí")
  const [quiereAsesor, setQuiereAsesor] = useState<"Sí" | "No">("No")

  // 3 · Contacto y propietario
  const [nombreC, setNombreC] = useState("")
  const [apellidoC, setApellidoC] = useState("")
  const [correoC, setCorreoC] = useState(() => leerSesion().correo)
  const [telC, setTelC] = useState("")
  const [propio, setPropio] = useState<"Sí" | "No">("Sí")
  const [nombreP, setNombreP] = useState("")
  const [apellidoP, setApellidoP] = useState("")
  const [tipoDocP, setTipoDocP] = useState("Cédula de ciudadanía")
  const [docP, setDocP] = useState("")
  const [telP, setTelP] = useState("")
  const [correoP, setCorreoP] = useState("")
  const [observ, setObserv] = useState("")
  const [refirmado, setRefirmado] = useState(false)
  /* Lo que había al abrir: al editar se compara para saber qué cambió. */
  const [inicial] = useState({ matricula, ciudad, barrio, direccion, venta })
  const [masDuenos, setMasDuenos] = useState<"Sí" | "No">("No")
  const [otros, setOtros] = useState([{ nombre: "", doc: "", correo: "" }])

  // 4 · Documentos y fotografías
  const [fotos, setFotos] = useState<string[]>([])
  const [sesionPedida, setSesion] = useState<SesionFotos | null>(null)
  /* Si cambia a una ciudad sin fotógrafo, la sesión no aplica. */
  const sesion = hayFotografo(ciudad) ? sesionPedida : null
  const [subidos, setSubidos] = useState<Record<string, string>>({
    "Certificado de tradición y libertad": "certificado.pdf",
  })
  const [archivos, setArchivos] = useState<Record<string, File>>({})
  const [rechazos, setRechazos] = useState<Record<string, number>>({})
  function elegirArchivo(titulo: string, f?: File) {
    if (!f) return
    if (validarDocumento(f.name).estado === "rechazado")
      setRechazos((r) => ({ ...r, [titulo]: (r[titulo] ?? 0) + 1 }))
    setSubidos((s) => ({ ...s, [titulo]: f.name }))
    setArchivos((a) => ({ ...a, [titulo]: f }))
    setError("")
  }
  function descargar(titulo: string, nombre: string) {
    const blob =
      archivos[titulo] ??
      new Blob([`Documento de ejemplo: ${titulo}`], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = archivos[titulo] ? nombre : nombre.replace(/\.\w+$/, ".txt")
    a.click()
    URL.revokeObjectURL(url)
  }

  // 5 · Resumen
  const [declaro, setDeclaro] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [paso, enviado])

  const esLote = tipo === "Lote"
  const esApto = tipo === "Apartamento"
  const esCasa = tipo === "Casa"
  const esLocal = tipo === "Local comercial"
  const esOficina = tipo === "Oficina"
  const conPiso = esApto || esLocal || esOficina
  const nombre = `${tipo} en ${barrio.trim() || "tu barrio"}`
  const ciudadCorta = ciudad.split(",")[0]
  const aPropio = propio === "Sí"
  const libre = gravamen === "Libre de deuda"
  const arrendado = disponibilidad === "Arrendado"
  const docsInmueble = documentos.map(([t]) => t)
  const duplicada = matriculaPublicada(matricula)
  const pedida = Number(mayor.replace(",", ".")) / 100
  const porcentaje = mayor === "" || pedida < minima ? minima : pedida
  const com = comision(venta, porcentaje)
  const resultados = Object.fromEntries(
    Object.entries(subidos).map(([k, v]) => [k, validarDocumento(v)])
  )
  const todosLosDocs = [...docsInmueble, ...(!aPropio ? [PODER] : [])]
  const nombresOtros =
    masDuenos === "Sí" ? otros.map((o) => o.nombre.trim()).filter(Boolean) : []

  /* Lo que se revisa al enviar y lo que después se ve en «Estado». */
  const datosInmueble: [string, string][] = [
    ["Tipo", `${tipo} · ${estado}`],
    ["Ciudad", ciudadCorta],
    ["Barrio", barrio || "—"],
    ["Conjunto", conjunto || "—"],
    ["Dirección", `${direccion || "—"}${numero ? ` · ${numero}` : ""}`],
    ["Estrato", estrato],
    ...(esLote
      ? ([["Área del lote", areaL ? `${areaL} m²` : "—"]] as [string, string][])
      : ([
          ["Área construida", areaC ? `${areaC} m²` : "—"],
          ...(esCasa || esApto ? [["Habitaciones", String(hab)]] : []),
          ["Baños", String(banos)],
          ["Parqueaderos", String(parq)],
          ["Depósito", deposito],
          ["Año de construcción", anio || "—"],
        ] as [string, string][])),
    ...(conPiso
      ? ([
          ["Piso", piso],
          ["Ascensor", ascensor],
        ] as [string, string][])
      : []),
  ]
  const datosPrecio: [string, string][] = [
    ["Precio de venta", venta ? formatCOP(venta) : "—"],
    ["Administración", formatCOP(admin)],
    ["Situación", gravamen],
    ...(!libre && deuda
      ? ([["Valor de la deuda", formatCOP(deuda)]] as [string, string][])
      : []),
    ["Disponibilidad", disponibilidad],
    ...(arrendado && canon
      ? ([["Canon", formatCOP(canon)]] as [string, string][])
      : []),
  ]
  const datosContacto: [string, string][] = [
    ["Contacto", `${nombreC} ${apellidoC}`.trim() || "—"],
    ["Correo", correoC || "—"],
    ["Teléfono", telC || "—"],
    ["Propietario", aPropio ? "Tú" : `${nombreP} ${apellidoP}`.trim() || "—"],
    ...(!aPropio
      ? ([["Documento", `${tipoDocP} ${docP}`]] as [string, string][])
      : []),
  ]
  const datosDocs: [string, string][] = [
    [
      "Documentos",
      `${docsInmueble.filter((t) => subidos[t]).length} de ${docsInmueble.length}`,
    ],
    ...(!aPropio
      ? ([["Poder", subidos[PODER] ? "Subido" : "Falta"]] as [string, string][])
      : []),
    [
      "Fotografías",
      fotos.length ? `${fotos.length} subidas` : "Sin fotos por ahora",
    ],
    ["Fotógrafo", sesion ? `Pedido ${textoSesion(sesion)}` : "No"],
  ]

  function validar(): string {
    if (paso === 0) {
      if (matricula.trim().length < 5)
        return "Escribe la matrícula inmobiliaria."
      if (duplicada)
        return "Este inmueble ya tiene un anuncio activo. Si el otro anuncio no es tuyo, pide que un asesor lo revise."
      if (barrio.trim().length < 2) return "Escribe el barrio."
      if (esApto && conjunto.trim().length < 2)
        return "Escribe el nombre del conjunto o edificio."
      if (direccion.trim().length < 5) return "Escribe la dirección."
      if (numero.trim().length < 1) return "Escribe el número del inmueble."
      if (esLote) {
        if (!(Number(areaL) > 0)) return "Escribe el área del lote en m²."
      } else {
        if (!(Number(areaC) > 0)) return "Escribe el área construida en m²."
        if (!(Number(anio) >= 1900 && Number(anio) <= AÑO_ACTUAL))
          return `Escribe un año de construcción entre 1900 y ${AÑO_ACTUAL}.`
        if ((esCasa || esApto) && hab < 1)
          return "Indica cuántas habitaciones tiene."
        if (banos < 1) return "Indica cuántos baños tiene."
      }
    }
    if (paso === 1) {
      if (!(venta > 0)) return "Escribe el precio de venta."
      if (mayor !== "" && pedida < minima)
        return `La comisión no puede ser menor a ${pct(minima)} %.`
      if (mayor !== "" && pedida > 0.2)
        return "La comisión no puede ser mayor a 20 %."
    }
    if (paso === 2) {
      if (nombreC.trim().length < 2) return "Escribe tu nombre."
      if (apellidoC.trim().length < 2) return "Escribe tu apellido."
      if (!correoValido(correoC))
        return "Escribe tu correo: ahí te enviamos el contrato."
      if (telC.replace(/\D/g, "").length < 7) return "Escribe tu teléfono."
      if (!aPropio) {
        if (nombreP.trim().length < 2)
          return "Escribe el nombre del propietario."
        if (apellidoP.trim().length < 2)
          return "Escribe el apellido del propietario."
        if (docP.replace(/\D/g, "").length < 5)
          return "Escribe el número de documento del propietario."
        if (telP.replace(/\D/g, "").length < 7)
          return "Escribe el teléfono del propietario."
        if (!correoValido(correoP))
          return "Escribe el correo del propietario: ahí le enviamos los avisos."
      }
      if (
        masDuenos === "Sí" &&
        otros.some(
          (o) =>
            o.nombre.trim().length < 2 ||
            o.doc.replace(/\D/g, "").length < 5 ||
            !correoValido(o.correo)
        )
      )
        return "Escribe el nombre, el documento y el correo de cada propietario."
    }
    if (paso === 3) {
      const falta = todosLosDocs.filter((t) => !subidos[t])
      if (falta.length)
        return `Para enviar, sube todos los documentos. Faltan ${falta.length}.`
      if (todosLosDocs.some((t) => resultados[t]?.estado === "bloqueado"))
        return "Con embargo, demanda o extinción de dominio no se puede publicar."
      if (todosLosDocs.some((t) => resultados[t]?.estado === "rechazado"))
        return "Cambia los documentos marcados: no pasaron la validación."
    }
    if (paso === 4 && !declaro) return "Marca la declaración para enviar."
    return ""
  }

  function continuar() {
    const e = validar()
    setError(e)
    if (e) return
    if (paso === 4)
      conIdentidad(() => {
        if (!editar)
          setIdNueva(
            crearPub(
              {
                nombre,
                ciudad,
                precio: venta,
                tipo: "inmueble",
                porcentaje,
                otrosDuenos: nombresOtros,
                conAsesor: quiereAsesor === "Sí" || atiendeVisitas === "No",
                secciones: [
                  { titulo: "Inmueble", items: datosInmueble },
                  {
                    titulo: "Financiera y disponibilidad",
                    items: datosPrecio,
                  },
                  { titulo: "Contacto y propietario", items: datosContacto },
                  { titulo: "Documentos y fotografías", items: datosDocs },
                ],
              },
              sesion
            )
          )
        setEnviado(true)
      })
    else setPaso(paso + 1)
  }

  function ir(p: number) {
    setError("")
    setPaso(p)
  }

  /* ---------- Pantalla de éxito ---------- */
  if (enviado && !editar)
    return <PublicarFinal id={idNueva} nombre={nombre} ciudad={ciudadCorta} />
  if (enviado) {
    return (
      <>
        <Card className="items-center gap-3.5 px-7 py-9 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-success text-background shadow-[0_0_0_10px_var(--success-soft)]">
            <Check aria-hidden className="size-9" strokeWidth={3} />
          </span>
          <h1 className="text-[28px]">
            {editar ? `Actualizaste tu ${editar}` : "Creaste tu inmueble"}
          </h1>
          <p className="max-w-[560px]">
            Validamos los cambios al instante. <b>Si pasan</b>, se aplican de
            una vez; si no, sigue en línea la versión anterior y te explicamos
            el motivo.
          </p>
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
            {nombre} · {ciudadCorta}
          </span>
          {venta !== inicial.venta && (
            <p className="max-w-[560px] text-[14px] text-muted-foreground">
              Cambiaste el precio: no hace falta firmar otra vez, porque la
              comisión es un porcentaje. Quienes ya ofertaron conservan sus
              condiciones y les avisamos.
            </p>
          )}
          {(matricula !== inicial.matricula ||
            ciudad !== inicial.ciudad ||
            barrio !== inicial.barrio ||
            direccion !== inicial.direccion) &&
            (refirmado ? (
              <p role="status" className="font-semibold text-success">
                Firmaste el contrato de nuevo con la comisión recalculada.
              </p>
            ) : (
              <div className="flex max-w-[560px] flex-col items-center gap-3">
                <p role="status">
                  <b>Cambiaste la ubicación o la matrícula.</b> Recalculamos la
                  comisión ({pct(porcentaje)} % + IVA) y hay que firmar el
                  contrato de nuevo. Mientras tanto sigue en línea la versión
                  anterior.
                </p>
                <Button onClick={() => conIdentidad(() => setRefirmado(true))}>
                  Firmar el contrato de nuevo
                </Button>
              </div>
            ))}
        </Card>
        <div className={g2}>
          <Card>
            <h2 className="text-xl">Qué sigue</h2>
            <ol aria-label="Estado del inmueble" className="flex flex-col">
              {[
                ["done", "Enviado", "Hoy"],
                ["now", "Validación", "Automática, en segundos"],
                ["todo", "Cambios aplicados", "Se actualiza la publicación"],
              ].map(([s, t, d], k, a) => (
                <li
                  key={t}
                  aria-current={s === "now" ? "step" : undefined}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {k < a.length - 1 && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-10 bottom-0.5 left-[18px] w-[3px] rounded bg-border",
                        s === "done" && "bg-success"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "z-10 flex size-[38px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-border bg-background font-bold text-secondary",
                      s === "done" &&
                        "border-success bg-success text-background",
                      s === "now" &&
                        "border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_rgb(26_28_30/0.12)]"
                    )}
                  >
                    {s === "done" ? (
                      <Check aria-hidden className="size-4" strokeWidth={3} />
                    ) : (
                      k + 1
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5 pt-1.5">
                    <b className={cn(s === "todo" && "text-muted-foreground")}>
                      {t}
                    </b>
                    <span className="text-muted-foreground">{d}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <h2 className="text-xl">Mientras tanto</h2>
            <ul className="flex flex-col">
              {[
                "Te avisamos por correo y WhatsApp",
                ...(sesion
                  ? [
                      `Sesión de fotos ${textoSesion(sesion)}: te escribimos para acordar el día`,
                    ]
                  : []),
                "Puedes ver el estado cuando quieras",
                "Si falta algo, te pedimos ajustes aquí",
              ].map((t) => (
                <li
                  key={t}
                  className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                >
                  {t}
                  <Check
                    aria-hidden
                    className="size-4 text-success"
                    strokeWidth={3}
                  />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              <Link href="/plataforma/vender" className={buttonVariants()}>
                Ver mi inmueble
              </Link>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "cursor-pointer"
                )}
              >
                Crear otro inmueble
              </button>
            </div>
          </Card>
        </div>
      </>
    )
  }

  /* ---------- Fila de documento (también el poder) ---------- */
  const fila = (t: string, d: string, id = t) => {
    const archivo = subidos[id]
    return (
      <div
        key={id}
        className="flex flex-wrap items-center gap-4 border-t border-border py-4 first:border-t-0"
      >
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full bg-accent",
            archivo && "bg-success text-background"
          )}
        >
          {archivo ? (
            <Check aria-hidden className="size-5" strokeWidth={3} />
          ) : (
            <FileText aria-hidden className="size-5" />
          )}
        </span>
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
          <b>{t}</b>
          <span className="text-muted-foreground">{archivo ?? d}</span>
          {archivo && resultados[id]?.estado === "ok" && (
            <span className="text-[14px] font-semibold text-success">
              Validado: cumple
            </span>
          )}
          {archivo && resultados[id] && resultados[id].estado !== "ok" && (
            <span
              role={resultados[id].estado === "nota" ? "status" : "alert"}
              className={cn(
                "text-[14px]",
                resultados[id].estado === "nota"
                  ? "text-muted-foreground"
                  : "font-semibold text-destructive"
              )}
            >
              {"mensaje" in resultados[id] ? resultados[id].mensaje : ""}
            </span>
          )}
          {(rechazos[id] ?? 0) >= 2 && (
            <ContactAdvisorButton
              className="mt-1 w-fit"
              detalle={`Ayuda con el documento: ${t}`}
            />
          )}
        </div>
        {archivo && (
          <details data-autoclose className="relative @min-[560px]:hidden">
            <summary
              aria-label={`Más acciones de ${t}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-11 cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden"
              )}
            >
              <EllipsisVertical aria-hidden className="size-5" />
            </summary>
            <div className="absolute top-full right-0 z-40 mt-2 flex min-w-44 flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
              <button
                type="button"
                onClick={() => descargar(id, archivo)}
                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-sm hover:bg-accent"
              >
                <Download aria-hidden className="size-4" />
                Descargar
              </button>
              <label className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-sm hover:bg-accent">
                <Upload aria-hidden className="size-4" />
                Cambiar
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  className="sr-only"
                  aria-label={`Cambiar ${t}`}
                  onChange={(e) => elegirArchivo(id, e.target.files?.[0])}
                />
              </label>
            </div>
          </details>
        )}
        {archivo && (
          <Button
            variant="outline"
            type="button"
            className="@max-[559px]:hidden"
            onClick={() => descargar(id, archivo)}
          >
            <Download aria-hidden />
            Descargar
          </Button>
        )}
        <label
          className={cn(
            buttonVariants({ variant: "outline" }),
            "cursor-pointer",
            archivo && "@max-[559px]:hidden"
          )}
        >
          {archivo ? "Cambiar" : "Subir"}
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            className="sr-only"
            aria-label={`${archivo ? "Cambiar" : "Subir"} ${t}`}
            onChange={(e) => elegirArchivo(id, e.target.files?.[0])}
          />
        </label>
      </div>
    )
  }

  /* ---------- Contenido de cada paso ---------- */
  const portada = [
    /* 1 · Información del inmueble */
    <div key="0" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Información del inmueble</h2>
        <p className="text-muted-foreground">
          Con estos datos las personas encuentran tu inmueble.
        </p>
      </div>

      <Field>
        <Label htmlFor="ci-matricula">Matrícula inmobiliaria</Label>
        <Input
          id="ci-matricula"
          value={matricula}
          onChange={(e) => setMatricula(e.target.value)}
          placeholder="Ej. 300-123456"
          aria-invalid={duplicada}
        />
        {duplicada ? (
          <>
            <p role="alert" className="text-destructive">
              Este inmueble ya tiene un anuncio activo. Si el otro anuncio no es
              tuyo, un asesor lo revisa.
            </p>
            <ContactAdvisorButton
              className="w-fit"
              detalle={`Anuncio repetido, matrícula ${matricula}`}
            />
          </>
        ) : (
          <Ayuda>Aparece en el certificado de tradición y libertad.</Ayuda>
        )}
      </Field>

      <div className="flex flex-col gap-2.5">
        <b>Tipo de inmueble</b>
        <div
          role="radiogroup"
          aria-label="Tipo de inmueble"
          className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-3.5"
        >
          {tipos.map(({ v, Icon }) => {
            const on = tipo === v
            return (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTipo(v)}
                className={cn(
                  "flex cursor-pointer items-center gap-3.5 rounded-xl border border-border bg-background px-4 py-3 text-left font-semibold hover:border-primary sm:flex-col sm:gap-3 sm:px-2.5 sm:pt-5 sm:pb-4 sm:text-center",
                  on &&
                    "border-primary bg-muted shadow-[inset_0_0_0_1px_var(--primary)]"
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full bg-accent sm:size-[52px]",
                    on && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon aria-hidden className="size-5 sm:size-[26px]" />
                </span>
                {v}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <b>Estado</b>
        <Segmentado
          label="Estado"
          value={estado}
          onChange={setEstado}
          options={["Usado", "Nuevo"] as const}
        />
      </div>

      <div className={g3}>
        <Field>
          <Label htmlFor="ci-ciudad">Ciudad</Label>
          <Select
            id="ci-ciudad"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
          >
            <option>Bucaramanga, Santander</option>
            <option>Floridablanca, Santander</option>
            <option>Girón, Santander</option>
            <option>Piedecuesta, Santander</option>
          </Select>
        </Field>
        <Field>
          <Label htmlFor="ci-comuna">
            Comuna
            <Opcional />
          </Label>
          <Input
            id="ci-comuna"
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
          />
        </Field>
        <Field>
          <Label htmlFor="ci-barrio">Barrio</Label>
          <Input
            id="ci-barrio"
            value={barrio}
            placeholder="Por ejemplo, Cabecera del Llano"
            onChange={(e) => setBarrio(e.target.value)}
          />
        </Field>
        <Field className="sm:col-span-2">
          <Label htmlFor="ci-conjunto">
            Nombre del conjunto
            {!esApto && <Opcional />}
          </Label>
          <Input
            id="ci-conjunto"
            value={conjunto}
            onChange={(e) => setConjunto(e.target.value)}
          />
        </Field>
        <Field>
          <Label htmlFor="ci-numero">Número del inmueble</Label>
          <Input
            id="ci-numero"
            value={numero}
            placeholder="Por ejemplo, 804"
            onChange={(e) => setNumero(e.target.value)}
          />
        </Field>
        <Field className="sm:col-span-3">
          <Label htmlFor="ci-direccion">Dirección</Label>
          <Input
            id="ci-direccion"
            value={direccion}
            placeholder="Por ejemplo, Carrera 33 #45-20"
            onChange={(e) => setDireccion(e.target.value)}
          />
          <Ayuda>
            Solo la verá Serrano; en la publicación se muestra la zona.
          </Ayuda>
        </Field>
        <Field>
          <Label htmlFor="ci-estrato">Estrato</Label>
          <Select
            id="ci-estrato"
            value={estrato}
            onChange={(e) => setEstrato(e.target.value)}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
        </Field>
        {conPiso && (
          <Field>
            <Label htmlFor="ci-piso">Piso</Label>
            <Select
              id="ci-piso"
              value={piso}
              onChange={(e) => setPiso(e.target.value)}
            >
              {Array.from({ length: 40 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </Select>
          </Field>
        )}
        {conPiso && (
          <Field>
            <Label id="ci-asc">Ascensor</Label>
            <Segmentado
              label="Ascensor"
              value={ascensor}
              onChange={setAscensor}
              options={["Sí", "No"] as const}
            />
          </Field>
        )}
        <Field>
          <Label htmlFor="ci-vista">
            Vista
            <Opcional />
          </Label>
          <Select
            id="ci-vista"
            value={vista}
            onChange={(e) => setVista(e.target.value)}
          >
            <option value="">Sin indicar</option>
            {[
              "Exterior",
              "Interior",
              "Panorámica",
              "A la montaña",
              "A la ciudad",
              "A zona verde",
            ].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className={g3}>
        {!esLote && (
          <>
            <Field>
              <Label htmlFor="ci-ap">
                Área privada (m²)
                <Opcional />
              </Label>
              <Input
                id="ci-ap"
                inputMode="numeric"
                value={areaP}
                onChange={(e) => setAreaP(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field>
              <Label htmlFor="ci-ac">Área construida (m²)</Label>
              <Input
                id="ci-ac"
                inputMode="numeric"
                value={areaC}
                onChange={(e) => setAreaC(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
          </>
        )}
        <Field>
          <Label htmlFor="ci-al">
            Área del lote (m²)
            {!esLote && <Opcional />}
          </Label>
          <Input
            id="ci-al"
            inputMode="numeric"
            value={areaL}
            onChange={(e) => setAreaL(e.target.value.replace(/\D/g, ""))}
          />
        </Field>
        {(esCasa || esApto) && (
          <Field>
            <Label id="ci-hab">Habitaciones</Label>
            <Contador
              id="ci-hab"
              label="Habitaciones"
              value={hab}
              onChange={setHab}
            />
          </Field>
        )}
        {!esLote && (
          <>
            <Field>
              <Label id="ci-banos">Baños</Label>
              <Contador
                id="ci-banos"
                label="Baños"
                value={banos}
                onChange={setBanos}
              />
            </Field>
            <Field>
              <Label id="ci-parq">Parqueaderos</Label>
              <Contador
                id="ci-parq"
                label="Parqueaderos"
                value={parq}
                onChange={setParq}
              />
            </Field>
            <Field>
              <Label id="ci-dep">Depósito</Label>
              <Segmentado
                label="Depósito"
                value={deposito}
                onChange={setDeposito}
                options={["Sí", "No"] as const}
              />
            </Field>
            <Field>
              <Label htmlFor="ci-anio">Año de construcción</Label>
              <Input
                id="ci-anio"
                inputMode="numeric"
                maxLength={4}
                value={anio}
                onChange={(e) => setAnio(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
          </>
        )}
      </div>

      {!esLote && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-bold">
            Zona social
            <Opcional />
          </legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-x-4 gap-y-3.5">
            {zonaSocial.map((a) => (
              <label
                key={a}
                className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap"
              >
                <Checkbox
                  checked={zona.includes(a)}
                  onCheckedChange={(c) =>
                    setZona((l) => (c ? [...l, a] : l.filter((x) => x !== a)))
                  }
                />
                {a}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>,

    /* 2 · Información financiera y disponibilidad */
    <div key="1" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">
          Información financiera y disponibilidad
        </h2>
        <p className="text-muted-foreground">
          Tú decides el precio. Las condiciones quedan en el contrato que
          firmas.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <b className="text-lg">Información financiera</b>
        <div className={g2}>
          <Field>
            <Label htmlFor="ci-venta">Precio de venta</Label>
            <MoneyInput id="ci-venta" value={venta} onChange={setVenta} />
            <Ayuda>En pesos colombianos.</Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-admin">Administración mensual</Label>
            <MoneyInput id="ci-admin" value={admin} onChange={setAdmin} />
            <Ayuda>Si no aplica, déjalo en 0.</Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-grav">Libre de deuda, hipoteca o leasing</Label>
            <Select
              id="ci-grav"
              value={gravamen}
              onChange={(e) => setGravamen(e.target.value)}
            >
              {["Libre de deuda", "Hipoteca", "Leasing"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="ci-notariales">
              Gastos notariales (escrituración y papeleo), {pct(NOTARIALES / 2)}{" "}
              %
            </Label>
            <output
              id="ci-notariales"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {formatCOP(Math.round(venta * (NOTARIALES / 2)))}
            </output>
            <Ayuda>
              Es la mitad del {pct(NOTARIALES)} % total. La otra mitad la paga
              el comprador.
            </Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-retencion">
              Retención en la fuente, {pct(RETENCION)} %
            </Label>
            <output
              id="ci-retencion"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {formatCOP(Math.round(venta * RETENCION))}
            </output>
            <Ayuda>
              La paga el vendedor y es un anticipo de su impuesto de renta.
            </Ayuda>
          </Field>
          {!libre && (
            <>
              <Field>
                <Label htmlFor="ci-ent">
                  Entidad financiera
                  <Opcional />
                </Label>
                <Input
                  id="ci-ent"
                  value={entidad}
                  onChange={(e) => setEntidad(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-deuda">
                  Valor de la deuda
                  <Opcional />
                </Label>
                <MoneyInput id="ci-deuda" value={deuda} onChange={setDeuda} />
              </Field>
            </>
          )}
        </div>
      </div>

      {editar && (
        <Note title="Cambiar el precio no exige firmar otra vez">
          La comisión es un porcentaje. Quienes ya ofertaron conservan sus
          condiciones y les avisamos del cambio. Si cambias la ubicación o la
          matrícula, sí hay que firmar el contrato de nuevo.
        </Note>
      )}

      <div className="flex flex-col gap-4">
        <b className="text-lg">Comisión de Serrano</b>
        <div className={g2}>
          <Field>
            <Label htmlFor="ci-comision">
              Comisión mínima, {pct(minima)} %
            </Label>
            <output
              id="ci-comision"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {formatCOP(Math.round(venta * minima))}
            </output>
            <Ayuda>
              Por ser{" "}
              {tipoCuenta === "inmobiliaria" ? "inmobiliaria" : "propietario"} y
              estar en zona {zonaInmueble === "rural" ? "rural" : "urbana"}. Se
              cobra al firmar la escritura de venta.
            </Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-mayor">
              Ofrecer una comisión mayor, en %
              <Opcional />
            </Label>
            <Input
              id="ci-mayor"
              inputMode="decimal"
              value={mayor}
              onChange={(e) => setMayor(e.target.value.replace(/[^\d.,]/g, ""))}
              aria-invalid={mayor !== "" && (pedida < minima || pedida > 0.2)}
            />
            <Ayuda>Una comisión mayor ayuda a que lo ofrezcan más.</Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-iva">IVA, {pct(IVA)} % de la comisión</Label>
            <output
              id="ci-iva"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {formatCOP(com.iva)}
            </output>
            <Ayuda>Se suma aparte de la comisión.</Ayuda>
          </Field>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <b className="text-lg">Visitas y asesor</b>
        <b>¿Atenderás tú las visitas?</b>
        <Segmentado
          label="¿Atenderás tú las visitas?"
          value={atiendeVisitas}
          onChange={setAtiendeVisitas}
          options={["Sí", "No"] as const}
        />
        {atiendeVisitas === "No" ? (
          <Note title="Un asesor atenderá las visitas">
            Lo asignamos solo, por zona, al publicar.
          </Note>
        ) : (
          <>
            <b>¿Quieres un asesor desde ya?</b>
            <Segmentado
              label="¿Quieres un asesor desde ya?"
              value={quiereAsesor}
              onChange={setQuiereAsesor}
              options={["Sí", "No"] as const}
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <b className="text-lg">Disponibilidad</b>
        <div className={g2}>
          <Field>
            <Label htmlFor="ci-disp">¿Cómo está el inmueble?</Label>
            <Select
              id="ci-disp"
              value={disponibilidad}
              onChange={(e) => setDisponibilidad(e.target.value)}
            >
              {["Arrendado", "Desocupado", "Habitado por el propietario"].map(
                (o) => (
                  <option key={o}>{o}</option>
                )
              )}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="ci-entrega">
              Fecha de entrega
              <Opcional />
            </Label>
            <Input
              id="ci-entrega"
              type="date"
              value={entrega}
              onChange={(e) => setEntrega(e.target.value)}
            />
          </Field>
          {arrendado && (
            <Field>
              <Label htmlFor="ci-canon">
                Canon de arrendamiento
                <Opcional />
              </Label>
              <MoneyInput id="ci-canon" value={canon} onChange={setCanon} />
              <Ayuda>Sin incluir la administración.</Ayuda>
            </Field>
          )}
        </div>
      </div>
    </div>,

    /* 3 · Contacto y propietario */
    <div key="2" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Contacto y propietario</h2>
        <p className="text-muted-foreground">
          Con estos datos te avisamos y te enviamos el contrato.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <b className="text-lg">Tus datos de contacto</b>
        <div className={g2}>
          <Field>
            <Label htmlFor="ci-nc">Nombre</Label>
            <Input
              id="ci-nc"
              value={nombreC}
              onChange={(e) => setNombreC(e.target.value)}
            />
          </Field>
          <Field>
            <Label htmlFor="ci-ac2">Apellido</Label>
            <Input
              id="ci-ac2"
              value={apellidoC}
              onChange={(e) => setApellidoC(e.target.value)}
            />
          </Field>
          <Field>
            <Label htmlFor="ci-ec">Correo electrónico</Label>
            <Input
              id="ci-ec"
              type="email"
              value={correoC}
              onChange={(e) => setCorreoC(e.target.value)}
            />
            <Ayuda>
              Es el de tu cuenta. Ahí te llegan el contrato y los avisos.
            </Ayuda>
          </Field>
          <Field>
            <Label htmlFor="ci-tc">Teléfono</Label>
            <Input
              id="ci-tc"
              type="tel"
              inputMode="tel"
              value={telC}
              onChange={(e) => setTelC(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <b className="text-lg">Propietario</b>
        <b>¿El inmueble está a tu nombre?</b>
        <Segmentado
          label="¿El inmueble está a tu nombre?"
          value={propio}
          onChange={setPropio}
          options={["Sí", "No"] as const}
        />
        {!aPropio && (
          <>
            <Note title="Necesitamos los datos del propietario y un poder">
              Como el inmueble no está a tu nombre, pídele al propietario un
              poder firmado que te autorice a venderlo. Lo subes en el paso de
              documentos.
            </Note>
            <div className={g2}>
              <Field>
                <Label htmlFor="ci-np">Nombre del propietario</Label>
                <Input
                  id="ci-np"
                  value={nombreP}
                  onChange={(e) => setNombreP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-ap2">Apellido del propietario</Label>
                <Input
                  id="ci-ap2"
                  value={apellidoP}
                  onChange={(e) => setApellidoP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-td">Tipo de documento</Label>
                <Select
                  id="ci-td"
                  value={tipoDocP}
                  onChange={(e) => setTipoDocP(e.target.value)}
                >
                  {[
                    "Cédula de ciudadanía",
                    "Cédula de extranjería",
                    "Pasaporte",
                    "NIT",
                  ].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="ci-dp">Número de documento</Label>
                <Input
                  id="ci-dp"
                  inputMode="numeric"
                  value={docP}
                  onChange={(e) => setDocP(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-tp">Teléfono del propietario</Label>
                <Input
                  id="ci-tp"
                  type="tel"
                  inputMode="tel"
                  value={telP}
                  onChange={(e) => setTelP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-ep">Correo del propietario</Label>
                <Input
                  id="ci-ep"
                  type="email"
                  value={correoP}
                  onChange={(e) => setCorreoP(e.target.value)}
                />
              </Field>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <b>¿Hay más propietarios?</b>
        <Segmentado
          label="¿Hay más propietarios?"
          value={masDuenos}
          onChange={setMasDuenos}
          options={["No", "Sí"] as const}
        />
        {masDuenos === "Sí" && (
          <>
            <Ayuda>
              Todos firman el contrato de corretaje: se lo enviamos a su correo.
            </Ayuda>
            {otros.map((o, k) => (
              <div key={k} className={g2}>
                <Field>
                  <Label htmlFor={`ci-on${k}`}>
                    Nombre del propietario {k + 2}
                  </Label>
                  <Input
                    id={`ci-on${k}`}
                    value={o.nombre}
                    onChange={(e) =>
                      setOtros((l) =>
                        l.map((x, j) =>
                          j === k ? { ...x, nombre: e.target.value } : x
                        )
                      )
                    }
                  />
                </Field>
                <Field>
                  <Label htmlFor={`ci-od${k}`}>Documento</Label>
                  <Input
                    id={`ci-od${k}`}
                    inputMode="numeric"
                    value={o.doc}
                    onChange={(e) =>
                      setOtros((l) =>
                        l.map((x, j) =>
                          j === k
                            ? { ...x, doc: e.target.value.replace(/\D/g, "") }
                            : x
                        )
                      )
                    }
                  />
                </Field>
                <Field>
                  <Label htmlFor={`ci-oc${k}`}>Correo electrónico</Label>
                  <Input
                    id={`ci-oc${k}`}
                    type="email"
                    value={o.correo}
                    onChange={(e) =>
                      setOtros((l) =>
                        l.map((x, j) =>
                          j === k ? { ...x, correo: e.target.value } : x
                        )
                      )
                    }
                  />
                </Field>
                {otros.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-fit"
                    onClick={() => setOtros((l) => l.filter((_, j) => j !== k))}
                  >
                    Quitar propietario {k + 2}
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              className="w-fit"
              onClick={() =>
                setOtros((l) => [...l, { nombre: "", doc: "", correo: "" }])
              }
            >
              <Plus aria-hidden />
              Agregar otro propietario
            </Button>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        <Label htmlFor="ci-obs2">
          Observaciones
          <Opcional />
        </Label>
        <textarea
          id="ci-obs2"
          rows={4}
          value={observ}
          onChange={(e) => setObserv(e.target.value)}
          className={textarea}
        />
        <Ayuda>
          Cuéntanos lo que no preguntamos arriba y quieras que sepamos.
        </Ayuda>
      </div>
    </div>,

    /* 4 · Documentos y fotografías */
    <div key="3" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Documentos y fotografías</h2>
        <p className="text-muted-foreground">
          Los validamos de forma automática para comprobar que puedes vender; no
          se publican. Las fotografías son opcionales.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <b className="text-lg">Documentos</b>
        <div className="@container">
          {documentos.map(([t, d]) => fila(t, d))}
          {!aPropio &&
            fila(
              "Poder firmado por el propietario",
              "Obligatorio · PDF o foto",
              PODER
            )}
        </div>
      </div>
      <Note title="Los validamos al instante">
        Necesitas todos los documentos para enviar. Si alguno no sirve, te
        decimos por qué y subes otro. Tras 2 rechazos puedes pedir ayuda a un
        asesor.
      </Note>

      <div className="flex flex-col gap-4">
        <b className="text-lg">
          Fotografías
          <Opcional />
        </b>
        {
          <>
            {fotos.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {fotos.map((f, i) => (
                  <li
                    key={`${f}-${i}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-border"
                  >
                    <Photo tone={(i % 5) + 1} label={f} />
                    {i === 0 && (
                      <Badge variant="brand" className="absolute top-2 left-2">
                        Portada
                      </Badge>
                    )}
                    <button
                      type="button"
                      aria-label={`Quitar ${f}`}
                      onClick={() =>
                        setFotos((l) => l.filter((_, j) => j !== i))
                      }
                      className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary/80 text-primary-foreground"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-col items-center gap-2.5 rounded-xl border-2 border-dashed border-input bg-muted/40 p-7 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-accent">
                <Upload aria-hidden className="size-6" />
              </span>
              <b>Arrastra tus fotos aquí</b>
              <span className="text-muted-foreground">
                JPG o PNG, hasta 10 MB cada una.
              </span>
              <label
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "cursor-pointer"
                )}
              >
                Elegir fotos
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const nombres = Array.from(e.target.files ?? []).map(
                      (f) => f.name
                    )
                    setFotos((l) => [...l, ...nombres])
                    e.target.value = ""
                  }}
                />
              </label>
            </div>
            <p aria-live="polite" className="text-muted-foreground">
              {fotos.length === 0
                ? "Puedes enviar sin fotos y subirlas después. La primera que subas es la portada."
                : `${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}. La primera es la portada.`}
            </p>
            <PedirFotos
              ciudad={ciudad}
              valor={sesionPedida}
              onChange={setSesion}
            />
          </>
        }
      </div>
    </div>,

    /* 5 · Resumen */
    <div key="4" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Revisa y envía</h2>
        <p className="text-muted-foreground">
          Mira que todo esté bien. Al enviar, lo validamos de forma automática;
          con tu firma del contrato queda publicado.
        </p>
      </div>
      <Resumen titulo="Inmueble" paso={0} ir={ir}>
        <Datos items={datosInmueble} />
      </Resumen>
      <Resumen titulo="Financiera y disponibilidad" paso={1} ir={ir}>
        <Datos items={datosPrecio} />
      </Resumen>
      <Resumen titulo="Contacto y propietario" paso={2} ir={ir}>
        <Datos items={datosContacto} />
      </Resumen>
      <Resumen titulo="Documentos y fotografías" paso={3} ir={ir}>
        <Datos items={datosDocs} />
      </Resumen>
      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox checked={declaro} onCheckedChange={(c) => setDeclaro(!!c)} />
        <span>
          {aPropio
            ? "Declaro que soy el propietario de este inmueble y que la información es verdadera."
            : "Declaro que cuento con poder del propietario para vender este inmueble y que la información es verdadera."}
        </span>
      </label>
    </div>,
  ]

  /* ---------- Panel lateral ---------- */
  const rango = precioReferencia({
    ciudad,
    tipo,
    estrato,
    area: Number(esLote ? areaL : areaC),
    zona: zonaInmueble,
  })
  const pos =
    venta && rango
      ? Math.min(
          100,
          Math.max(
            0,
            ((venta - rango.desde) / (rango.hasta - rango.desde)) * 100
          )
        )
      : 50
  const millones = (n: number) =>
    `$ ${Math.round(n / 1_000_000).toLocaleString("es-CO")} M`

  return (
    <>
      {editar && (
        <div>
          <BackLink href="/plataforma/vender">Regresar</BackLink>
        </div>
      )}
      <PageHead
        title={editar ? `Editar ${editar}` : "Nuevo inmueble"}
        subtitle={`Paso ${paso + 1} de ${pasos.length} · se guarda automáticamente`}
      />

      {observaciones && observaciones.length > 0 && (
        <section
          aria-labelledby="ci-obs"
          className="flex flex-col gap-3 rounded-xl border-2 border-primary bg-accent px-5 py-[18px]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <TriangleAlert aria-hidden className="size-5" />
            </span>
            <div className="flex flex-col">
              <b id="ci-obs" className="text-lg">
                Corrige {observaciones.length}{" "}
                {observaciones.length === 1 ? "ajuste" : "ajustes"} para
                publicar
              </b>
              {validadoEl && (
                <span className="text-muted-foreground">
                  Validación automática · {validadoEl}
                </span>
              )}
            </div>
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {observaciones.map((o, i) => (
              <li
                key={`${o.paso}-${i}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-background px-4 py-3"
              >
                <span className="min-w-0 flex-1 basis-64">
                  <b>{pasos[o.paso]}:</b> {o.texto}
                </span>
                <Button variant="outline" size="sm" onClick={() => ir(o.paso)}>
                  Ir a {pasos[o.paso].toLowerCase()}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Card className="px-7 pt-[22px] pb-[18px]">
        <ol aria-label="Pasos para crear" className="flex">
          {pasos.map((p, k) => {
            const done = k < paso
            const now = k === paso
            return (
              <li
                key={p}
                aria-current={now ? "step" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-1.5 text-center text-muted-foreground",
                  done && "text-success",
                  now && "text-primary",
                  k < pasos.length - 1 &&
                    "after:absolute after:top-[18px] after:right-[calc(-50%+24px)] after:left-[calc(50%+24px)] after:h-[3px] after:rounded-sm after:bg-border",
                  done && "after:bg-success"
                )}
              >
                <span
                  className={cn(
                    "relative z-10 flex size-[38px] items-center justify-center rounded-full border-[2.5px] border-border bg-background font-bold text-secondary",
                    done && "border-success bg-success text-background",
                    now &&
                      "border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_rgb(26_28_30/0.12)]"
                  )}
                >
                  {done ? (
                    <Check aria-hidden className="size-4" strokeWidth={3} />
                  ) : (
                    k + 1
                  )}
                </span>
                <b
                  className={cn(
                    "text-[14px] font-medium max-md:hidden",
                    now && "font-semibold"
                  )}
                >
                  {p}
                </b>
              </li>
            )
          })}
        </ol>
      </Card>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="min-w-0 gap-[22px]">
          {observaciones
            ?.filter((o) => o.paso === paso)
            .map((o, i) => (
              <div
                key={`${o.paso}-${i}`}
                role="note"
                className="flex items-start gap-3 rounded-xl border-l-[6px] border-primary bg-accent px-[18px] py-4"
              >
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <b>Lo que hay que corregir en este paso</b>
                  <span>{o.texto}</span>
                </div>
              </div>
            ))}
          {portada[paso]}

          {error && (
            <p role="alert" className="font-semibold text-destructive">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            {paso > 0 || editar ? (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                {editar && (
                  <Link
                    href="/plataforma/vender"
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "max-sm:w-full"
                    )}
                  >
                    Cancelar
                  </Link>
                )}
                {paso > 0 && (
                  <Button
                    variant="ghost"
                    onClick={() => ir(paso - 1)}
                    className="max-sm:w-full"
                  >
                    ← Atrás
                  </Button>
                )}
              </div>
            ) : (
              <span className="max-sm:hidden" />
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <Link
                href="/plataforma/vender"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "max-sm:w-full"
                )}
              >
                Guardar borrador
              </Link>
              <Button onClick={continuar} className="max-sm:w-full">
                {paso === pasos.length - 1 ? "Enviar" : "Continuar"}
              </Button>
            </div>
          </div>
        </Card>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          {paso === pasos.length - 1 ? (
            <div
              role="status"
              className="flex flex-col items-start gap-3 rounded-xl border border-border bg-accent px-5 py-4"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Info aria-hidden className="size-5" />
              </span>
              <b className="text-lg">Qué pasa al enviar</b>
              <span>
                {editar ? (
                  <>
                    Validamos tus cambios <b>al instante</b>. Si pasan, se
                    aplican de una vez; si no, sigue en línea la versión
                    anterior y te explicamos el motivo.
                  </>
                ) : (
                  <>
                    Validamos tu inmueble <b>al instante</b>, firmas el contrato
                    de corretaje y queda publicado. No hay que esperar a nadie.
                  </>
                )}
              </span>
            </div>
          ) : (
            <Note title="Todo es automático">
              {editar
                ? "Actualizas tu publicación y envías los cambios. Se validan al instante."
                : "Creas tu inmueble, lo envías y firmas el contrato. Se publica sin esperar a nadie."}
            </Note>
          )}

          {paso === 0 && (
            <Card className="gap-3">
              <div className="flex items-center gap-4">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-xl">
                  <Photo tone={1} label={nombre} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[19px]">{nombre}</h3>
                  <span className="text-muted-foreground">{ciudad}</span>
                </div>
              </div>
              <div>
                <Badge variant="secondary">Borrador</Badge>
              </div>
            </Card>
          )}

          {paso === 1 && (
            <Card>
              <h3 className="text-[19px]">Precios de referencia</h3>
              <p className="text-muted-foreground">
                {esLote
                  ? `Lote de ${areaL || "—"} m²`
                  : `${tipo} de ${areaC || "—"} m²`}{" "}
                en {barrio || "tu zona"}, {ciudadCorta}.{" "}
                <b className="text-foreground">Ejemplo.</b>
              </p>
              <div className="flex flex-col gap-2">
                <div className="relative h-3 rounded-md bg-[linear-gradient(90deg,#CDD2D7,#6E747A,#CDD2D7)]">
                  <i
                    className="absolute -top-[5px] -ml-[11px] size-[22px] rounded-full border-[3px] border-background bg-primary shadow-[0_2px_8px_rgb(26_28_30/0.3)]"
                    style={{ left: `${pos}%` }}
                  />
                </div>
                <div className="flex justify-between text-[14px] text-muted-foreground">
                  <span>{rango ? millones(rango.desde) : "—"}</span>
                  <span>Tu precio</span>
                  <span>{rango ? millones(rango.hasta) : "—"}</span>
                </div>
              </div>
              <span className="text-muted-foreground">
                {!venta || !rango
                  ? "Escribe tu precio y el área para compararlo con la zona."
                  : venta >= rango.desde && venta <= rango.hasta
                    ? "Tu precio está dentro del rango de la zona."
                    : venta > rango.hasta
                      ? "Tu precio está por encima del rango de la zona."
                      : "Tu precio está por debajo del rango de la zona."}
              </span>
            </Card>
          )}

          {paso === 3 && (
            <Card>
              <h3 className="text-[19px]">Para buenas fotos</h3>
              <ul className="flex flex-col">
                {[
                  "Con luz natural, de día",
                  "Horizontales, sin filtros",
                  "Fachada, sala, cocina y alcobas",
                ].map((t) => (
                  <li
                    key={t}
                    className="border-t border-border py-3 first:border-t-0"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card>
            <h3 className="text-[19px]">Lo que llevas</h3>
            <ul className="flex flex-col">
              {pasos.map((p, k) => (
                <li
                  key={p}
                  className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                >
                  {p}
                  <span
                    className={cn(
                      "text-muted-foreground",
                      k < paso && "text-success"
                    )}
                  >
                    {k < paso
                      ? "✓ Listo"
                      : k === paso
                        ? "En curso"
                        : "Pendiente"}
                  </span>
                </li>
              ))}
            </ul>
            <span className="text-muted-foreground">
              Se guarda solo cada vez que continúas.
            </span>
          </Card>
        </aside>
      </div>
    </>
  )
}

/** Aviso lateral con borde a la izquierda y escudo. */
export function Note({
  title,
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="note"
      className="flex items-start gap-3.5 rounded-xl border-l-[6px] border-primary bg-accent px-[18px] py-4"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <ShieldCheck aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col gap-0.5">
        {title && <b>{title}</b>}
        <span className="text-accent-foreground">{children}</span>
      </div>
    </div>
  )
}
