"use client"

import Link from "@/components/site/link"
import {
  Building2,
  Camera,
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
import { BackLink, MoneyInput, Opcional, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, Input, Label, Select } from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

const pasos = [
  "Datos",
  "Características",
  "Precio",
  "Fotos",
  "Documentos",
  "Agenda",
  "Revisión",
]
const MIN_FOTOS = 5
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
] as const

const amenidades = [
  "Conjunto cerrado",
  "Piscina",
  "Gimnasio",
  "Zona BBQ",
  "Balcón",
  "Terraza",
  "Ascensor",
  "Vigilancia 24 h",
]

const serviciosLote = [
  "Agua",
  "Energía",
  "Gas natural",
  "Alcantarillado",
  "Internet",
  "Pozo o aljibe",
]

const amenidadesLocal = [
  "Vitrina a la calle",
  "Aire acondicionado",
  "Bodega o depósito",
  "Mezzanine",
  "Cuarto de basuras",
  "Planta eléctrica",
  "Acometida trifásica",
  "Conexión de gas",
]

const documentos = [
  ["Certificado de tradición y libertad", "Máximo 30 días de expedido · PDF", true],
  ["Escritura pública", "Las páginas de identificación del inmueble · PDF", true],
  ["Cédula del propietario", "Por ambos lados · PDF o foto", true],
  ["Impuesto predial", "El del último año · PDF", true],
  [
    "Paz y salvo de administración",
    "Solo si vives en conjunto o edificio · PDF",
    false,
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
      className="inline-flex self-start rounded-[10px] border border-border bg-background p-1"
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

export function CrearInmueble({
  editar,
  observaciones,
  revisadoPor,
}: {
  /** Si se edita algo ya creado: cambia el título y se puede cancelar o regresar. */
  editar?: "inmueble" | "proyecto"
  /** Ajustes que pidió Serrano: se muestran arriba y en el paso al que corresponden. */
  observaciones?: { paso: number; texto: string }[]
  revisadoPor?: string
}) {
  const [paso, setPaso] = useState(0)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState("")

  // 1 · Datos
  const [tipo, setTipo] = useState("Casa")
  const [estado, setEstado] = useState<"Usado" | "Nuevo">("Usado")
  const [ciudad, setCiudad] = useState("Bucaramanga, Santander")
  const [barrio, setBarrio] = useState("Cabecera del Llano")
  const [direccion, setDireccion] = useState("Carrera 33 #45-20")
  const [extra, setExtra] = useState("Torre 2, apto 804")

  // 2 · Características
  const [areaC, setAreaC] = useState("210")
  const [areaL, setAreaL] = useState("240")
  const [estrato, setEstrato] = useState("5")
  const [hab, setHab] = useState(4)
  const [banos, setBanos] = useState(3)
  const [parq, setParq] = useState(2)
  const [antig, setAntig] = useState("Entre 5 y 10 años")
  const [piso, setPiso] = useState("No aplica")
  const [servicio, setServicio] = useState("Sí")
  const [descripcion, setDescripcion] = useState(
    "Casa de dos pisos en Cabecera del Llano, con sala-comedor amplio, cocina integral y patio. Cerca de colegios y vías principales."
  )
  const [amen, setAmen] = useState<string[]>([
    "Conjunto cerrado",
    "Gimnasio",
    "Zona BBQ",
    "Terraza",
    "Ascensor",
  ])

  // 2 · Lote
  const [frente, setFrente] = useState("20")
  const [fondo, setFondo] = useState("60")
  const [topografia, setTopografia] = useState("Plano")
  const [usoSuelo, setUsoSuelo] = useState("Residencial")
  const [via, setVia] = useState("Pavimentada")
  const [cerramiento, setCerramiento] = useState<"Sí" | "No">("No")
  const [parcelacion, setParcelacion] = useState<"Sí" | "No">("No")
  const [esquinero, setEsquinero] = useState<"Sí" | "No">("No")
  const [servLote, setServLote] = useState<string[]>(["Agua", "Energía"])
  // 2 · Local comercial
  const [alturaLibre, setAlturaLibre] = useState("3")
  const [frenteCalle, setFrenteCalle] = useState("6")
  const [ubicacionLocal, setUbicacionLocal] = useState("En calle principal")
  const [usoLocal, setUsoLocal] = useState("Comercio")
  const [pisoLocal, setPisoLocal] = useState("Primer piso")
  const [amenLocal, setAmenLocal] = useState<string[]>([
    "Vitrina a la calle",
    "Bodega o depósito",
  ])

  // 3 · Precio
  const [venta, setVenta] = useState(890_000_000)
  const [admin, setAdmin] = useState(420_000)
  const [predial, setPredial] = useState(2_350_000)
  const [negociable, setNegociable] = useState<"Sí" | "No">("Sí")
  const [credito, setCredito] = useState<"Sí" | "No">("Sí")

  // 4 · Fotos
  const [opcionFotos, setOpcionFotos] = useState<"subir" | "sesion">("subir")
  const [fotos, setFotos] = useState<string[]>([
    "fachada.jpg",
    "sala.jpg",
    "cocina.jpg",
    "alcoba.jpg",
  ])

  // 5 · Documentos
  const [subidos, setSubidos] = useState<Record<string, string>>({
    "Certificado de tradición y libertad": "certificado.pdf",
    "Escritura pública": "escritura.pdf",
    "Cédula del propietario": "cedula.pdf",
  })

  const [archivos, setArchivos] = useState<Record<string, File>>({})
  function elegirArchivo(titulo: string, f?: File) {
    if (!f) return
    setSubidos((s) => ({ ...s, [titulo]: f.name }))
    setArchivos((a) => ({ ...a, [titulo]: f }))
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

  // 6 · Agenda
  const [acompano, setAcompano] = useState(true)
  const [dias, setDias] = useState<Dia[]>(
    diasSemana.map((nombre, i) => ({
      nombre,
      on: i < 6,
      desde: 540,
      hasta: i === 5 ? 780 : 1020,
    }))
  )
  const [duracion, setDuracion] = useState(45)
  const [entre, setEntre] = useState(15)
  const [aviso, setAviso] = useState("24 horas antes")
  const [fechas, setFechas] = useState<string[]>([])
  const [fechaNueva, setFechaNueva] = useState("")
  const [indicaciones, setIndicaciones] = useState("")

  // 7 · Revisión
  const [declaro, setDeclaro] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [paso, enviado])

  const esLote = tipo === "Lote"
  const esLocal = tipo === "Local comercial"
  const nombre = `${tipo} en ${barrio.trim() || "tu barrio"}`
  const ciudadCorta = ciudad.split(",")[0]

  function validar(): string {
    if (paso === 0) {
      if (barrio.trim().length < 2) return "Escribe el barrio."
      if (direccion.trim().length < 5) return "Escribe la dirección."
    }
    if (paso === 1) {
      if (esLote) {
        if (!(Number(areaL) > 0)) return "Escribe el área del lote en m²."
      } else if (!(Number(areaC) > 0)) return "Escribe el área construida en m²."
      if (descripcion.trim().length < 80)
        return `La descripción necesita mínimo 80 caracteres. Llevas ${descripcion.trim().length}.`
    }
    if (paso === 2 && !(venta > 0)) return "Escribe el precio de venta."
    if (paso === 3 && opcionFotos === "subir" && fotos.length < MIN_FOTOS)
      return `Sube mínimo ${MIN_FOTOS} fotos. Llevas ${fotos.length}.`
    if (paso === 5 && acompano && !dias.some((d) => d.on))
      return "Elige al menos un día para acompañar las visitas."
    if (paso === 6 && !declaro)
      return "Marca la declaración para enviar a revisión."
    return ""
  }

  function continuar() {
    const e = validar()
    setError(e)
    if (e) return
    if (paso === 6) setEnviado(true)
    else setPaso(paso + 1)
  }

  function ir(p: number) {
    setError("")
    setPaso(p)
  }

  /* ---------- Pantalla de éxito ---------- */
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
            {editar ? "Enviamos los cambios a revisión." : "Lo enviamos a revisión."}{" "}
            <b>
              {editar ? "Se publican" : "Todavía no está publicado:"}
            </b>{" "}
            {editar ? "cuando Serrano los apruebe." : "se publica cuando Serrano lo apruebe."}
          </p>
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
            {nombre} · {ciudadCorta}
          </span>
        </Card>
        <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
          <Card>
            <h2 className="text-xl">Qué sigue</h2>
            <ol aria-label="Estado del inmueble" className="flex flex-col">
              {[
                ["done", "Enviado", "Hoy"],
                ["now", "Revisión de Serrano", "Tarda de 1 a 2 días hábiles"],
                ["todo", "Aprobado", "Serrano confirma que todo está bien"],
                ["todo", "Publicado", "Tu inmueble aparece en la web"],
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
                      s === "done" && "border-success bg-success text-background",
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
                "Puedes ver el estado cuando quieras",
                "Si falta algo, te pedimos ajustes aquí",
              ].map((t) => (
                <li
                  key={t}
                  className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                >
                  {t}
                  <Check aria-hidden className="size-4 text-success" strokeWidth={3} />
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

  /* ---------- Contenido de cada paso ---------- */
  const portada = [
    <div key="0" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">
          ¿Qué vas a vender y dónde está?
        </h2>
        <p className="text-muted-foreground">
          Con estos datos las personas encuentran tu inmueble.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <b>Tipo de inmueble</b>
        <div
          role="radiogroup"
          aria-label="Tipo de inmueble"
          className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-3.5"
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

      <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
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
          <Label htmlFor="ci-barrio">Barrio</Label>
          <Input
            id="ci-barrio"
            value={barrio}
            placeholder="Por ejemplo, Cabecera del Llano"
            onChange={(e) => setBarrio(e.target.value)}
          />
        </Field>
        <Field className="sm:col-span-2">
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
        <Field className="sm:col-span-2">
          <Label htmlFor="ci-extra">
            Torre, apartamento o complemento
            <Opcional />
          </Label>
          <Input
            id="ci-extra"
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-2.5">
        <b>Confirma la ubicación</b>
        <div className="relative h-[220px] overflow-hidden rounded-xl bg-[linear-gradient(135deg,#EDEFF1,#D9DDE1)]">
          <svg
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={10}
            aria-hidden
            className="absolute inset-0 size-full"
          >
            <path d="M-10 150L240 110 420 150 610 90" />
            <path d="M180 -10L240 110 200 230" />
            <path d="M420 -10L420 150 470 230" />
            <path d="M-10 60L120 40 300 60 610 30" strokeWidth={6} />
          </svg>
          <span
            aria-hidden
            className="absolute top-[42%] left-[52%] flex size-11 -translate-x-1/2 -translate-y-full -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] bg-primary shadow-[0_6px_16px_rgb(26_28_30/0.35)]"
          >
            <i className="size-3.5 rounded-full bg-background" />
          </span>
          <span className="absolute bottom-3.5 left-3.5 max-w-[calc(100%-28px)] truncate rounded-lg bg-background px-3 py-2 font-semibold shadow-[0_4px_12px_rgb(26_28_30/0.18)]">
            {direccion || "Escribe la dirección"} · {ciudadCorta}
          </span>
        </div>
      </div>
    </div>,

    /* 2 · Características */
    esLote || esLocal ? (
      <div key="1" className="flex flex-col gap-[22px]">
        <div className="flex flex-col gap-1">
          <h2 className="text-[26px] leading-tight">
            {esLote ? "Cuéntanos cómo es el lote" : "Cuéntanos cómo es el local"}
          </h2>
          <p className="text-muted-foreground">
            {esLote
              ? "Estos son los datos que más pregunta quien compra un lote."
              : "Estos son los datos que más pregunta quien busca un local comercial."}
          </p>
        </div>
        {esLote ? (
          <>
            <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]">
              <Field>
                <Label htmlFor="ci-al">Área del lote (m²)</Label>
                <Input
                  id="ci-al"
                  inputMode="numeric"
                  value={areaL}
                  onChange={(e) => setAreaL(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-frente">Frente (m)</Label>
                <Input
                  id="ci-frente"
                  inputMode="numeric"
                  value={frente}
                  onChange={(e) => setFrente(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-fondo">Fondo (m)</Label>
                <Input
                  id="ci-fondo"
                  inputMode="numeric"
                  value={fondo}
                  onChange={(e) => setFondo(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <Field>
                <Label htmlFor="ci-topo">Topografía</Label>
                <Select
                  id="ci-topo"
                  value={topografia}
                  onChange={(e) => setTopografia(e.target.value)}
                >
                  {["Plano", "Ligeramente inclinado", "Inclinado", "Muy inclinado"].map(
                    (o) => (
                      <option key={o}>{o}</option>
                    )
                  )}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="ci-uso">Uso del suelo</Label>
                <Select
                  id="ci-uso"
                  value={usoSuelo}
                  onChange={(e) => setUsoSuelo(e.target.value)}
                >
                  {["Residencial", "Comercial", "Industrial", "Campestre", "Mixto"].map(
                    (o) => (
                      <option key={o}>{o}</option>
                    )
                  )}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="ci-via">Vía de acceso</Label>
                <Select
                  id="ci-via"
                  value={via}
                  onChange={(e) => setVia(e.target.value)}
                >
                  {["Pavimentada", "Destapada", "Trocha"].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]">
              <Field>
                <Label id="ci-cerr">¿Tiene cerramiento?</Label>
                <Segmentado
                  label="¿Tiene cerramiento?"
                  value={cerramiento}
                  onChange={setCerramiento}
                  options={["Sí", "No"]}
                />
              </Field>
              <Field>
                <Label id="ci-parc">¿Está en parcelación o conjunto?</Label>
                <Segmentado
                  label="¿Está en parcelación o conjunto?"
                  value={parcelacion}
                  onChange={setParcelacion}
                  options={["Sí", "No"]}
                />
              </Field>
              <Field>
                <Label id="ci-esq">¿Es esquinero?</Label>
                <Segmentado
                  label="¿Es esquinero?"
                  value={esquinero}
                  onChange={setEsquinero}
                  options={["Sí", "No"]}
                />
              </Field>
            </div>
          </>
        ) : (
          <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]">
            <Field>
              <Label htmlFor="ci-ac">Área construida (m²)</Label>
              <Input
                id="ci-ac"
                inputMode="numeric"
                value={areaC}
                onChange={(e) => setAreaC(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field>
              <Label htmlFor="ci-pisol">Piso o nivel</Label>
              <Select
                id="ci-pisol"
                value={pisoLocal}
                onChange={(e) => setPisoLocal(e.target.value)}
              >
                {["Primer piso", "Segundo piso", "Sótano", "Mezzanine", "Otro nivel"].map(
                  (o) => (
                    <option key={o}>{o}</option>
                  )
                )}
              </Select>
            </Field>
            <Field>
              <Label htmlFor="ci-alt">Altura libre (m)</Label>
              <Input
                id="ci-alt"
                inputMode="numeric"
                value={alturaLibre}
                onChange={(e) => setAlturaLibre(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field>
              <Label htmlFor="ci-fc">Frente a la calle (m)</Label>
              <Input
                id="ci-fc"
                inputMode="numeric"
                value={frenteCalle}
                onChange={(e) => setFrenteCalle(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field>
              <Label htmlFor="ci-ubi">Ubicación</Label>
              <Select
                id="ci-ubi"
                value={ubicacionLocal}
                onChange={(e) => setUbicacionLocal(e.target.value)}
              >
                {[
                  "En calle principal",
                  "En centro comercial",
                  "En galería o pasaje",
                  "En zona residencial",
                ].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label htmlFor="ci-usol">Uso permitido</Label>
              <Select
                id="ci-usol"
                value={usoLocal}
                onChange={(e) => setUsoLocal(e.target.value)}
              >
                {["Comercio", "Oficina", "Restaurante", "Servicios", "Mixto"].map(
                  (o) => (
                    <option key={o}>{o}</option>
                  )
                )}
              </Select>
            </Field>
            <Field>
              <Label id="ci-banos">Baños</Label>
              <Contador id="ci-banos" label="Baños" value={banos} onChange={setBanos} />
            </Field>
            <Field>
              <Label id="ci-parq">Parqueaderos</Label>
              <Contador id="ci-parq" label="Parqueaderos" value={parq} onChange={setParq} />
            </Field>
            <Field>
              <Label htmlFor="ci-antig">Antigüedad</Label>
              <Select
                id="ci-antig"
                value={antig}
                onChange={(e) => setAntig(e.target.value)}
              >
                {[
                  "Estrenar",
                  "Menos de 5 años",
                  "Entre 5 y 10 años",
                  "Entre 10 y 20 años",
                  "Más de 20 años",
                ].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-bold">
            {esLote ? "Servicios públicos disponibles" : "Lo que tiene"}
          </legend>
          <div className="grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))]">
            {(esLote ? serviciosLote : amenidadesLocal).map((a) => {
              const lista = esLote ? servLote : amenLocal
              const set = esLote ? setServLote : setAmenLocal
              return (
                <label key={a} className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap">
                  <Checkbox
                    checked={lista.includes(a)}
                    onCheckedChange={(c) =>
                      set((l) => (c ? [...l, a] : l.filter((x) => x !== a)))
                    }
                  />
                  {a}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2.5">
          <Label htmlFor="ci-desc">Descripción</Label>
          <textarea
            id="ci-desc"
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className={textarea}
          />
          <Ayuda>Mínimo 80 caracteres. No incluyas teléfonos ni correos.</Ayuda>
        </div>
      </div>
    ) : (
    <div key="1" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Cuéntanos cómo es</h2>
        <p className="text-muted-foreground">
          Entre más claro, más rápido se aprueba y más personas lo ven.
        </p>
      </div>
      <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]">
        <Field>
          <Label htmlFor="ci-ac">Área construida (m²)</Label>
          <Input
            id="ci-ac"
            inputMode="numeric"
            value={areaC}
            onChange={(e) => setAreaC(e.target.value.replace(/\D/g, ""))}
          />
        </Field>
        <Field>
          <Label htmlFor="ci-al">Área del lote (m²)</Label>
          <Input
            id="ci-al"
            inputMode="numeric"
            value={areaL}
            onChange={(e) => setAreaL(e.target.value.replace(/\D/g, ""))}
          />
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
        <Field>
          <Label id="ci-hab">Habitaciones</Label>
          <Contador id="ci-hab" label="Habitaciones" value={hab} onChange={setHab} />
        </Field>
        <Field>
          <Label id="ci-banos">Baños</Label>
          <Contador id="ci-banos" label="Baños" value={banos} onChange={setBanos} />
        </Field>
        <Field>
          <Label id="ci-parq">Parqueaderos</Label>
          <Contador id="ci-parq" label="Parqueaderos" value={parq} onChange={setParq} />
        </Field>
        <Field>
          <Label htmlFor="ci-antig">Antigüedad</Label>
          <Select
            id="ci-antig"
            value={antig}
            onChange={(e) => setAntig(e.target.value)}
          >
            {[
              "Estrenar",
              "Menos de 5 años",
              "Entre 5 y 10 años",
              "Entre 10 y 20 años",
              "Más de 20 años",
            ].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
        <Field>
          <Label htmlFor="ci-piso">Piso</Label>
          <Select
            id="ci-piso"
            value={piso}
            onChange={(e) => setPiso(e.target.value)}
          >
            <option>No aplica</option>
            {Array.from({ length: 20 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </Select>
        </Field>
        <Field>
          <Label htmlFor="ci-serv">Alcoba de servicio</Label>
          <Select
            id="ci-serv"
            value={servicio}
            onChange={(e) => setServicio(e.target.value)}
          >
            <option>Sí</option>
            <option>No</option>
          </Select>
        </Field>
      </div>

      <div className="flex flex-col gap-2.5">
        <Label htmlFor="ci-desc">Descripción</Label>
        <textarea
          id="ci-desc"
          rows={4}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className={textarea}
        />
        <Ayuda>
          Mínimo 80 caracteres. No incluyas teléfonos ni correos.
        </Ayuda>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-bold">Lo que tiene</legend>
        <div className="grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))]">
          {amenidades.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap">
              <Checkbox
                checked={amen.includes(a)}
                onCheckedChange={(c) =>
                  setAmen((l) => (c ? [...l, a] : l.filter((x) => x !== a)))
                }
              />
              {a}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
    ),

    /* 3 · Precio */
    <div key="2" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Precio y condiciones</h2>
        <p className="text-muted-foreground">
          Tú decides el precio. Serrano te confirma las condiciones al aprobar.
        </p>
      </div>
      <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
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
          <Label htmlFor="ci-predial">Impuesto predial anual</Label>
          <MoneyInput id="ci-predial" value={predial} onChange={setPredial} />
        </Field>
        <Field>
          <Label>¿Es negociable?</Label>
          <Segmentado
            label="¿Es negociable?"
            value={negociable}
            onChange={setNegociable}
            options={["Sí", "No"] as const}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-2.5">
        <b>¿Aceptas que el comprador pague con crédito hipotecario?</b>
        <Segmentado
          label="Crédito hipotecario"
          value={credito}
          onChange={setCredito}
          options={["Sí", "No"] as const}
        />
        <Ayuda>
          La mayoría de compradores usa crédito; aceptarlo te da más
          posibilidades.
        </Ayuda>
      </div>
    </div>,

    /* 4 · Fotos */
    <div key="3" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Las fotos de tu inmueble</h2>
        <p className="text-muted-foreground">
          Elige cómo quieres tenerlas. Puedes cambiar de opción cuando quieras.
        </p>
      </div>
      <div role="radiogroup" aria-label="Fotos" className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
        {(
          [
            ["subir", "Subir mis fotos", "Ya las tengo y las subo yo.", Upload],
            [
              "sesion",
              "Agendar sesión fotográfica",
              "Un fotógrafo las toma por ti.",
              Camera,
            ],
          ] as const
        ).map(([v, t, d, Icon]) => {
          const on = opcionFotos === v
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setOpcionFotos(v)}
              className={cn(
                "flex cursor-pointer items-center gap-3.5 rounded-xl border border-border bg-background p-[18px] text-left hover:border-primary",
                on && "border-primary bg-muted shadow-[inset_0_0_0_1px_var(--primary)]"
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full bg-accent",
                  on && "bg-primary text-primary-foreground"
                )}
              >
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="flex flex-col">
                <b>{t}</b>
                <span className="text-[14px] text-muted-foreground">{d}</span>
              </span>
            </button>
          )
        })}
      </div>

      {opcionFotos === "subir" ? (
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
              className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}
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
                  setError("")
                  e.target.value = ""
                }}
              />
            </label>
          </div>
          <p aria-live="polite">
            <b>
              {fotos.length} de {MIN_FOTOS} fotos.
            </b>{" "}
            Mínimo {MIN_FOTOS} para enviar a revisión. La primera es la
            portada.
          </p>
        </>
      ) : (
        <Note title="No necesitas subir fotos">
          Un fotógrafo de Serrano te contactará para acordar la fecha de la
          sesión en {direccion || "tu inmueble"}. Puedes continuar sin subir
          ninguna foto.
        </Note>
      )}
    </div>,

    /* 5 · Documentos */
    <div key="4" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Documentos del inmueble</h2>
        <p className="text-muted-foreground">
          Serrano los usa para comprobar que puedes vender. Solo Serrano los
          ve.
        </p>
      </div>
      <div className="@container">
        {documentos.map(([t, d, obligatorio]) => {
          const archivo = subidos[t]
          return (
            <div
              key={t}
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
                <span className="text-muted-foreground">
                  {archivo ?? d}
                </span>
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
                      onClick={() => descargar(t, archivo)}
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
                        onChange={(e) => elegirArchivo(t, e.target.files?.[0])}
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
                  onClick={() => descargar(t, archivo)}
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
                  onChange={(e) => elegirArchivo(t, e.target.files?.[0])}
                />
              </label>
            </div>
          )
        })}
      </div>
      <Note title="¿No tienes algún documento?">
        Puedes enviar el inmueble igual: tu asesor te ayudará a conseguirlo
        durante la revisión.
      </Note>
    </div>,

    /* 6 · Agenda */
    <div key="5" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">
          Cuándo pueden visitar tu inmueble
        </h2>
        <p className="text-muted-foreground">
          Elige cómo quieres participar en las visitas.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-center gap-2.5 font-bold whitespace-nowrap">
          <Checkbox checked={acompano} onCheckedChange={(c) => setAcompano(!!c)} />
          Quiero acompañar las visitas
        </label>
        <Ayuda>
          El asesor de Serrano siempre atiende. Elige los horarios en que tú
          puedes acompañar.
        </Ayuda>
      </div>

      {acompano && (
        <>
          <div className="flex flex-col gap-1">
            <b>Días y horarios</b>
            <div>
              {dias.map((d, i) => (
                <div
                  key={d.nombre}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border py-3 first:border-t-0"
                >
                  <label className="flex w-36 cursor-pointer items-center gap-2.5 whitespace-nowrap">
                    <Checkbox
                      checked={d.on}
                      onCheckedChange={(c) =>
                        setDias((l) =>
                          l.map((x, j) => (j === i ? { ...x, on: !!c } : x))
                        )
                      }
                    />
                    <b>{d.nombre}</b>
                  </label>
                  {d.on ? (
                    <div className="flex min-w-[260px] flex-1 items-center gap-2.5 max-[420px]:basis-full [&_select]:min-w-0 [&_select]:flex-1">
                      <Select
                        aria-label={`${d.nombre}: desde`}
                        value={d.desde}
                        onChange={(e) =>
                          setDias((l) =>
                            l.map((x, j) =>
                              j === i ? { ...x, desde: Number(e.target.value) } : x
                            )
                          )
                        }
                      >
                        {horas.map((h) => (
                          <option key={h} value={h}>
                            {hora(h)}
                          </option>
                        ))}
                      </Select>
                      <span className="text-muted-foreground">a</span>
                      <Select
                        aria-label={`${d.nombre}: hasta`}
                        value={d.hasta}
                        onChange={(e) =>
                          setDias((l) =>
                            l.map((x, j) =>
                              j === i ? { ...x, hasta: Number(e.target.value) } : x
                            )
                          )
                        }
                      >
                        {horas
                          .filter((h) => h > d.desde)
                          .map((h) => (
                            <option key={h} value={h}>
                              {hora(h)}
                            </option>
                          ))}
                      </Select>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">
                      No atiendo este día
                    </span>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setDias((l) =>
                  l.map((x) => ({
                    ...x,
                    on: true,
                    desde: l[0].desde,
                    hasta: l[0].hasta,
                  }))
                )
              }
              className="mt-1.5 cursor-pointer self-start font-semibold underline underline-offset-4"
            >
              Copiar el horario del lunes a todos los días
            </button>
          </div>

          <div className="@container">
          <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]">
            <Field>
              <Label htmlFor="ci-dur">Duración de cada visita</Label>
              <Select
                id="ci-dur"
                value={duracion}
                onChange={(e) => setDuracion(Number(e.target.value))}
              >
                {[30, 45, 60].map((n) => (
                  <option key={n} value={n}>
                    {n} minutos
                  </option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label htmlFor="ci-ent">Tiempo entre visitas</Label>
              <Select
                id="ci-ent"
                value={entre}
                onChange={(e) => setEntre(Number(e.target.value))}
              >
                {[0, 15, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} minutos
                  </option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label htmlFor="ci-avi">Aviso mínimo</Label>
              <Select
                id="ci-avi"
                value={aviso}
                onChange={(e) => setAviso(e.target.value)}
              >
                {["2 horas antes", "12 horas antes", "24 horas antes", "48 horas antes"].map(
                  (o) => (
                    <option key={o}>{o}</option>
                  )
                )}
              </Select>
            </Field>
          </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <b>Fechas en las que no puedes acompañar</b>
            <div className="flex flex-wrap items-center gap-2.5">
              {fechas.map((f) => (
                <span
                  key={f}
                  className="flex items-center gap-2 rounded-full border border-border bg-accent py-1 pr-1.5 pl-3.5 font-semibold"
                >
                  {f}
                  <button
                    type="button"
                    aria-label={`Quitar ${f}`}
                    onClick={() => setFechas((l) => l.filter((x) => x !== f))}
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-border"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  aria-label="Agregar fecha"
                  value={fechaNueva}
                  onChange={(e) => setFechaNueva(e.target.value)}
                  className="w-auto"
                />
                <Button
                  variant="outline"
                  type="button"
                  disabled={!fechaNueva}
                  onClick={() => {
                    if (fechaNueva && !fechas.includes(fechaNueva))
                      setFechas((l) => [...l, fechaNueva])
                    setFechaNueva("")
                  }}
                >
                  + Agregar fecha
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="flex flex-col gap-2.5">
        <Label htmlFor="ci-ind">Indicaciones para el asesor
          <Opcional />
        </Label>
        <textarea
          id="ci-ind"
          rows={2}
          value={indicaciones}
          onChange={(e) => setIndicaciones(e.target.value)}
          className={textarea}
        />
      </div>
    </div>,

    /* 7 · Revisión */
    <div key="6" className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-tight">Revisa y envía a Serrano</h2>
        <p className="text-muted-foreground">
          Mira que todo esté bien. Después de enviar, Serrano lo revisa antes
          de publicarlo.
        </p>
      </div>
      <Resumen titulo="Tipo y ubicación" paso={0} ir={ir}>
        <Datos
          items={[
            ["Tipo", `${tipo} · ${estado}`],
            ["Ciudad", ciudadCorta],
            ["Barrio", barrio || "—"],
          ]}
        />
      </Resumen>
      <Resumen titulo="Características" paso={1} ir={ir}>
        <Datos
          items={
            esLote
              ? [
                  ["Área del lote", areaL ? `${areaL} m²` : "—"],
                  ["Frente × fondo", `${frente || "—"} × ${fondo || "—"} m`],
                  ["Topografía", topografia],
                  ["Uso del suelo", usoSuelo],
                  ["Vía de acceso", via],
                  ["Servicios", servLote.length ? servLote.join(", ") : "Ninguno"],
                ]
              : esLocal
                ? [
                    ["Área", areaC ? `${areaC} m²` : "—"],
                    ["Piso o nivel", pisoLocal],
                    ["Ubicación", ubicacionLocal],
                    ["Uso permitido", usoLocal],
                    ["Baños", String(banos)],
                    ["Parqueaderos", String(parq)],
                  ]
                : [
                    ["Área", areaC ? `${areaC} m²` : "—"],
                    ["Habitaciones", String(hab)],
                    ["Baños", String(banos)],
                    ["Parqueaderos", String(parq)],
                    ["Estrato", estrato],
                    ["Antigüedad", antig],
                  ]
          }
        />
      </Resumen>
      <Resumen titulo="Precio" paso={2} ir={ir}>
        <Datos
          items={[
            ["Venta", venta ? formatCOP(venta) : "—"],
            ["Negociable", negociable],
            ["Acepta crédito", credito],
          ]}
        />
      </Resumen>
      <Resumen titulo="Fotos" paso={3} ir={ir}>
        <p>
          {opcionFotos === "subir"
            ? `${fotos.length} fotos subidas`
            : "Sesión fotográfica con Serrano"}
        </p>
      </Resumen>
      <Resumen titulo="Documentos" paso={4} ir={ir}>
        <Datos
          items={[
            [
              "Subidos",
              `${documentos.filter(([t, , o]) => o && subidos[t]).length} de 4`,
            ],
            [
              "Falta",
              documentos
                .filter(([t, , o]) => o && !subidos[t])
                .map(([t]) => t)
                .join(", ") || "Nada",
            ],
          ]}
        />
      </Resumen>
      <Resumen titulo="Agenda de visitas" paso={5} ir={ir}>
        <Datos
          items={
            acompano
              ? [
                  [
                    "Días",
                    dias
                      .filter((d) => d.on)
                      .map((d) => d.nombre.slice(0, 3))
                      .join(", ") || "Ninguno",
                  ],
                  ["Cada visita", `${duracion} minutos`],
                  ["Aviso mínimo", aviso],
                ]
              : [["Acompañas", "No, atiende solo el asesor"]]
          }
        />
      </Resumen>
      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox checked={declaro} onCheckedChange={(c) => setDeclaro(!!c)} />
        <span>
          Declaro que soy el propietario o tengo autorización para vender este
          inmueble, y que la información es verdadera.
        </span>
      </label>
    </div>,
  ]

  /* ---------- Panel lateral ---------- */
  const referencia = 620_000_000
  const tope = 1_050_000_000
  const pos = venta
    ? Math.min(100, Math.max(0, ((venta - referencia) / (tope - referencia)) * 100))
    : 50
  const primerosDias = dias.filter((d) => d.on).slice(0, 3)
  const franjas = (d: Dia) => {
    const out: string[] = []
    for (
      let m = d.desde;
      m + duracion <= d.hasta && out.length < 4;
      m += duracion + entre
    )
      out.push(hora(m))
    return out
  }

  return (
    <>
      {editar && (
        <div>
          <BackLink href="/plataforma/vender">Regresar</BackLink>
        </div>
      )}
      <PageHead
        title={editar ? `Editar ${editar}` : "Nuevo inmueble"}
        subtitle={`Paso ${paso + 1} de 7 · se guarda automáticamente`}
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
                Serrano pidió {observaciones.length}{" "}
                {observaciones.length === 1 ? "ajuste" : "ajustes"} antes de publicar
              </b>
              {revisadoPor && (
                <span className="text-muted-foreground">{revisadoPor}</span>
              )}
            </div>
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {observaciones.map((o) => (
              <li
                key={o.paso}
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
                  {done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : k + 1}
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
            .map((o) => (
              <div
                key={o.paso}
                role="note"
                className="flex items-start gap-3 rounded-xl border-l-[6px] border-primary bg-accent px-[18px] py-4"
              >
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <b>Lo que pidió Serrano en este paso</b>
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
                {paso === 6 ? "Enviar a revisión" : "Continuar"}
              </Button>
            </div>
          </div>
        </Card>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          {paso === 6 ? (
            <div
              role="status"
              className="flex flex-col items-start gap-3 rounded-xl border border-border bg-accent px-5 py-4"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Info aria-hidden className="size-5" />
              </span>
              <b className="text-lg">Qué pasa al enviar</b>
              <span>
                {editar
                  ? <>Tus cambios <b>no se publican</b> todavía. Serrano los revisa en 1 a 2 días hábiles y te avisa si los aprueba o si necesita ajustes.</>
                  : <>Tu inmueble queda creado pero <b>no se publica</b>. Serrano lo revisa en 1 a 2 días hábiles y te avisa si lo aprueba o si necesita ajustes.</>}
              </span>
            </div>
          ) : (
            <Note
              title={
                paso === 5 ? "El asesor siempre atiende" : "Serrano revisa antes de publicar"
              }
            >
              {paso === 5
                ? "Estos son los horarios en que tú puedes acompañar. Cada visita agendada te llega como aviso."
                : editar
                  ? "Actualizas tu publicación y envías los cambios. Se publican cuando Serrano los aprueba."
                  : "Creas tu inmueble y lo envías. Se publica solo cuando Serrano lo aprueba."}
            </Note>
          )}

          {paso < 2 && (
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

          {paso === 2 && (
            <Card>
              <h3 className="text-[19px]">Precios de referencia</h3>
              <p className="text-muted-foreground">
                {esLote
                  ? `Lote de ${areaL || "—"} m²`
                  : esLocal
                    ? `Local comercial de ${areaC || "—"} m²`
                    : `${tipo} de ${hab} habitaciones`}{" "}
                en {barrio || "tu zona"}.{" "}
                <b className="text-foreground">Ejemplo.</b>
              </p>
              <div className="flex flex-col gap-2">
                <div className="relative h-3 rounded-md bg-[linear-gradient(90deg,#CDD2D7,#6E747A,#CDD2D7)]">
                  <i
                    className="absolute -top-[5px] size-[22px] -ml-[11px] rounded-full border-[3px] border-background bg-primary shadow-[0_2px_8px_rgb(26_28_30/0.3)]"
                    style={{ left: `${pos}%` }}
                  />
                </div>
                <div className="flex justify-between text-[14px] text-muted-foreground">
                  <span>$ 620 M</span>
                  <span>Tu precio</span>
                  <span>$ 1.050 M</span>
                </div>
              </div>
              <span className="text-muted-foreground">
                {!venta
                  ? "Escribe tu precio para compararlo con la zona."
                  : venta >= referencia && venta <= tope
                    ? "Tu precio está dentro del rango de la zona."
                    : "Tu precio está fuera del rango de la zona."}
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

          {paso === 5 && acompano && (
            <Card className="gap-3.5">
              <h3 className="text-[19px]">Así verán tu agenda</h3>
              <span className="text-muted-foreground">
                Los próximos horarios disponibles.
              </span>
              {primerosDias.map((d) => (
                <div key={d.nombre} className="flex flex-col gap-2">
                  <b>{d.nombre}</b>
                  <div className="flex flex-wrap gap-2">
                    {franjas(d).map((f) => (
                      <span
                        key={f}
                        className="rounded-lg border border-border bg-accent px-3 py-1.5 text-[14px] font-semibold"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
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
                    {k < paso ? "✓ Listo" : k === paso ? "En curso" : "Pendiente"}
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
