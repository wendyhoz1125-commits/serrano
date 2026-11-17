"use client"

import Link from "@/components/site/link"
import { Check, FileText, Download, Info, TriangleAlert, Upload, X } from "lucide-react"
import { Fragment, useEffect, useState } from "react"

import { Photo } from "@/components/photo"
import {
  Ayuda,
  Contador,
  Datos,
  Note,
  Resumen,
  Segmentado,
  diasSemana,
  hora,
  horas,
  textarea,
  type Dia,
} from "@/components/platform/crear-inmueble"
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
  "Zonas y descripción",
  "Fotos",
  "Tipologías",
  "Documentos",
  "Agenda",
  "Revisión",
]
const MIN_FOTOS = 6
const MAX_CERCA = 8

const zonasComunes = [
  "Piscina",
  "Gimnasio",
  "Salón social",
  "Zona BBQ",
  "Parque infantil",
  "Coworking",
  "Sala de juegos",
  "Portería 24 h",
  "Parqueadero de visitantes",
  "Zona de mascotas",
  "Terraza común",
  "Ascensores",
]

/* [título, ayuda, obligatorio] */
const docsProyecto = [
  ["Licencia de construcción", "Vigente · PDF", true],
  ["Certificado de tradición del lote", "Máximo 30 días de expedido · PDF", true],
  ["Certificado de la fiduciaria", "Que confirme la fiducia del proyecto · PDF", true],
  [
    "Radicado de documentos para la venta",
    "El que se presenta ante la autoridad municipal · PDF",
    true,
  ],
  ["Reglamento de propiedad horizontal", "Si ya está aprobado · PDF", false],
] as const
const docsConstructora = [
  ["Certificado de existencia y representación", "Máximo 30 días · PDF", true],
  ["RUT", "Actualizado · PDF", true],
  ["Cédula del representante legal", "Por ambos lados · PDF o foto", true],
] as const
const todosDocs = [...docsProyecto, ...docsConstructora]

type Tipologia = {
  id: number
  nombre: string
  areaP: string
  areaC: string
  hab: number
  banos: number
  parq: number
  balcon: string
  deposito: "Sí" | "No"
  servicio: "Sí" | "No"
  plano: string
  unidades: string
  precio: number
  separacion: number
}

const tipologiasIniciales: Tipologia[] = [
  { id: 1, nombre: "Tipo A", areaP: "62", areaC: "68", hab: 2, banos: 2, parq: 1, balcon: "Balcón", deposito: "No", servicio: "No", plano: "plano-tipo-a.pdf", unidades: "32", precio: 345_000_000, separacion: 5_000_000 },
  { id: 2, nombre: "Tipo B", areaP: "85", areaC: "92", hab: 3, banos: 2, parq: 1, balcon: "Balcón", deposito: "Sí", servicio: "No", plano: "plano-tipo-b.pdf", unidades: "40", precio: 450_000_000, separacion: 5_000_000 },
  { id: 3, nombre: "Tipo C", areaP: "108", areaC: "118", hab: 3, banos: 3, parq: 2, balcon: "Terraza", deposito: "Sí", servicio: "Sí", plano: "", unidades: "24", precio: 590_000_000, separacion: 8_000_000 },
]

const completa = (t: Tipologia) =>
  t.nombre.trim().length > 0 && Number(t.areaP) > 0 && t.precio > 0

export function CrearProyecto({
  editar,
  observaciones,
  revisadoPor,
}: {
  /** Si se edita un proyecto ya creado: cambia el título y se puede cancelar o regresar. */
  editar?: boolean
  observaciones?: { paso: number; texto: string }[]
  revisadoPor?: string
}) {
  const [paso, setPaso] = useState(0)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState("")

  // 1 · Datos
  const [nombre, setNombre] = useState("Reserva de Piedecuesta")
  const [constructora, setConstructora] = useState("Constructora Prisma")
  const [torres, setTorres] = useState(2)
  const [etapa, setEtapa] = useState<"Sobre planos" | "En construcción" | "Entrega inmediata">("Sobre planos")
  const [entrega, setEntrega] = useState("Diciembre de 2027")
  const [ciudad, setCiudad] = useState("Piedecuesta, Santander")
  const [direccion, setDireccion] = useState("Carrera 8 con Calle 12")

  // 2 · Zonas y descripción
  const [descripcion, setDescripcion] = useState(
    "Proyecto de dos torres en Piedecuesta, a pocos minutos del casco urbano y de las principales vías. Apartamentos de dos y tres alcobas, con balcón y zonas comunes pensadas para la familia."
  )
  const [pisos, setPisos] = useState(12)
  const [zonas, setZonas] = useState<string[]>([
    "Piscina",
    "Gimnasio",
    "Salón social",
    "Zona BBQ",
    "Parque infantil",
    "Portería 24 h",
    "Parqueadero de visitantes",
    "Zona de mascotas",
    "Ascensores",
  ])
  const [cerca, setCerca] = useState<string[]>([
    "Colegios a 5 min",
    "Centro comercial",
    "Vía principal",
    "Clínica",
    "Parque",
  ])
  const [cercaNueva, setCercaNueva] = useState("")

  // 3 · Fotos
  const [fotos, setFotos] = useState<string[]>([
    "fachada.jpg",
    "zonas-comunes.jpg",
    "piscina.jpg",
    "render-sala.jpg",
  ])
  const [recorrido, setRecorrido] = useState("")
  const [avance, setAvance] = useState<string[]>([])

  // 4 · Tipologías y forma de pago
  const [tipologias, setTipologias] = useState<Tipologia[]>(tipologiasIniciales)
  const [sel, setSel] = useState(2)
  const [cuotaInicial, setCuotaInicial] = useState("30 % del valor")
  const [cuotasObra, setCuotasObra] = useState("24 cuotas mensuales")
  const [fiduciaria, setFiduciaria] = useState("Fiduciaria Santander")
  const [credito, setCredito] = useState(true)
  const [leasing, setLeasing] = useState(true)
  const [subsidios, setSubsidios] = useState(true)
  const [ahorro, setAhorro] = useState(false)

  // 5 · Documentos
  const [subidos, setSubidos] = useState<Record<string, string>>({
    "Licencia de construcción": "licencia.pdf",
    "Certificado de tradición del lote": "tradicion.pdf",
    "Certificado de existencia y representación": "existencia.pdf",
    RUT: "rut.pdf",
  })
  const [archivos, setArchivos] = useState<Record<string, File>>({})
  function elegirArchivo(titulo: string, f?: File) {
    if (!f) return
    setSubidos((s) => ({ ...s, [titulo]: f.name }))
    setArchivos((a) => ({ ...a, [titulo]: f }))
  }
  function descargar(titulo: string, nombreArchivo: string) {
    const blob =
      archivos[titulo] ??
      new Blob([`Documento de ejemplo: ${titulo}`], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = archivos[titulo] ? nombreArchivo : nombreArchivo.replace(/\.\w+$/, ".txt")
    a.click()
    URL.revokeObjectURL(url)
  }

  // 6 · Agenda
  const [acompano, setAcompano] = useState(true)
  const [dias, setDias] = useState<Dia[]>(
    diasSemana.map((n, i) => ({ nombre: n, on: true, desde: 600, hasta: 1080 }))
  )
  const [duracion, setDuracion] = useState(60)
  const [simultaneas, setSimultaneas] = useState(4)
  const [aviso, setAviso] = useState("24 horas antes")
  const [sala, setSala] = useState("Sala de ventas · Carrera 8 con Calle 12")
  const [fechas, setFechas] = useState<string[]>([])
  const [fechaNueva, setFechaNueva] = useState("")
  const [indicaciones, setIndicaciones] = useState("")

  // 7 · Revisión
  const [declaro, setDeclaro] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [paso, enviado])

  const ciudadCorta = ciudad.split(",")[0]
  const tip = tipologias[Math.min(sel, tipologias.length - 1)]
  const unidadesTotal = tipologias.reduce((a, t) => a + (Number(t.unidades) || 0), 0)
  const precioDesde = tipologias.length ? Math.min(...tipologias.map((t) => t.precio || Infinity)) : 0
  const areas = tipologias.map((t) => Number(t.areaP)).filter((n) => n > 0)
  const conPlano = tipologias.filter((t) => t.plano).length

  function actualizar(patch: Partial<Tipologia>) {
    setTipologias((l) => l.map((t, i) => (i === sel ? { ...t, ...patch } : t)))
  }
  function agregarTipologia() {
    const id = Math.max(0, ...tipologias.map((t) => t.id)) + 1
    setTipologias((l) => [
      ...l,
      { id, nombre: `Tipo ${String.fromCharCode(64 + l.length + 1)}`, areaP: "", areaC: "", hab: 2, banos: 2, parq: 1, balcon: "Sin balcón", deposito: "No", servicio: "No", plano: "", unidades: "", precio: 0, separacion: 0 },
    ])
    setSel(tipologias.length)
  }
  function duplicar() {
    const id = Math.max(0, ...tipologias.map((t) => t.id)) + 1
    setTipologias((l) => [...l, { ...tip, id, nombre: `${tip.nombre} (copia)` }])
    setSel(tipologias.length)
  }
  function eliminar() {
    if (tipologias.length < 2) return
    setTipologias((l) => l.filter((_, i) => i !== sel))
    setSel(0)
  }

  function validar(): string {
    if (paso === 0) {
      if (nombre.trim().length < 3) return "Escribe el nombre del proyecto."
      if (constructora.trim().length < 2) return "Escribe el nombre de la constructora."
      if (direccion.trim().length < 5) return "Escribe la dirección o ubicación del proyecto."
    }
    if (paso === 1 && descripcion.trim().length < 120)
      return `La descripción necesita mínimo 120 caracteres. Llevas ${descripcion.trim().length}.`
    if (paso === 2 && fotos.length < MIN_FOTOS)
      return `Sube mínimo ${MIN_FOTOS} imágenes. Llevas ${fotos.length}.`
    if (paso === 3) {
      if (!tipologias.length) return "Agrega al menos una tipología."
      const mala = tipologias.findIndex((t) => !completa(t))
      if (mala >= 0) {
        setSel(mala)
        return `Completa la tipología ${tipologias[mala].nombre || mala + 1}: nombre, área y precio.`
      }
    }
    if (paso === 5 && acompano && !dias.some((d) => d.on))
      return "Elige al menos un día para acompañar las visitas."
    if (paso === 6 && !declaro) return "Marca la declaración para enviar a revisión."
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
            {editar ? "Actualizaste tu proyecto" : "Creaste tu proyecto"}
          </h1>
          <p className="max-w-[560px]">
            {editar ? "Enviamos los cambios a revisión." : "Lo enviamos a revisión."}{" "}
            <b>{editar ? "Se publican" : "Todavía no está publicado:"}</b>{" "}
            {editar ? "cuando Serrano los apruebe." : "se publica cuando Serrano lo apruebe."}
          </p>
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
            {nombre} · {ciudadCorta}
          </span>
        </Card>
        <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
          <Card>
            <h2 className="text-xl">Qué sigue</h2>
            <ol aria-label="Estado del proyecto" className="flex flex-col">
              {[
                ["done", "Enviado", "Hoy"],
                ["now", "Revisión de Serrano", "Tarda de 1 a 2 días hábiles"],
                ["todo", "Aprobado", "Serrano confirma que todo está bien"],
                ["todo", "Publicado", "Tu proyecto aparece en la web"],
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
                    {s === "done" ? <Check aria-hidden className="size-4" strokeWidth={3} /> : k + 1}
                  </span>
                  <div className="flex flex-col gap-0.5 pt-1.5">
                    <b className={cn(s === "todo" && "text-muted-foreground")}>{t}</b>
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
                Ver mi proyecto
              </Link>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}
              >
                Crear otro proyecto
              </button>
            </div>
          </Card>
        </div>
      </>
    )
  }

  /* ---------- Fila de documento ---------- */
  function fila(t: string, d: string) {
    const archivo = subidos[t]
    return (
      <div className="flex flex-wrap items-center gap-4 border-t border-border py-4 first:border-t-0">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full bg-accent",
            archivo && "bg-success text-background"
          )}
        >
          {archivo ? <Check aria-hidden className="size-5" strokeWidth={3} /> : <FileText aria-hidden className="size-5" />}
        </span>
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
          <b>{t}</b>
          <span className="text-muted-foreground">{archivo ?? d}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {archivo && (
            <Button variant="outline" type="button" onClick={() => descargar(t, archivo)}>
              <Download aria-hidden />
              Descargar
            </Button>
          )}
          <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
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
      </div>
    )
  }

  const titulo = (h: string, p: string) => (
    <div className="flex flex-col gap-1">
      <h2 className="text-[26px] leading-tight">{h}</h2>
      <p className="text-muted-foreground">{p}</p>
    </div>
  )
  const grid3 =
    "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]"
  const grid2 =
    "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]"

  /* ---------- Contenido de cada paso ---------- */
  const contenido = [
    /* 1 · Datos */
    <div key="0" className="flex flex-col gap-[22px]">
      {titulo("Cuéntanos de tu proyecto", "Con estos datos las personas encuentran tu proyecto.")}
      <div className={grid2}>
        <Field className="sm:col-span-2">
          <Label htmlFor="cp-nombre">Nombre del proyecto</Label>
          <Input id="cp-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Field>
        <Field>
          <Label htmlFor="cp-constructora">Constructora</Label>
          <Input id="cp-constructora" value={constructora} onChange={(e) => setConstructora(e.target.value)} />
        </Field>
        <Field>
          <Label id="cp-torres">Número de torres</Label>
          <Contador id="cp-torres" label="Torres" value={torres} onChange={(n) => setTorres(Math.max(1, n))} />
        </Field>
      </div>
      <div className="flex flex-col gap-2.5">
        <b>Etapa del proyecto</b>
        <Segmentado
          label="Etapa del proyecto"
          value={etapa}
          onChange={setEtapa}
          options={["Sobre planos", "En construcción", "Entrega inmediata"] as const}
        />
      </div>
      <div className={grid2}>
        {etapa !== "Entrega inmediata" && (
          <Field>
            <Label htmlFor="cp-entrega">Fecha estimada de entrega</Label>
            <Select id="cp-entrega" value={entrega} onChange={(e) => setEntrega(e.target.value)}>
              {["Diciembre de 2026", "Junio de 2027", "Diciembre de 2027", "Junio de 2028", "Diciembre de 2028"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
        )}
        <Field>
          <Label htmlFor="cp-ciudad">Ciudad</Label>
          <Select id="cp-ciudad" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
            {["Bucaramanga, Santander", "Floridablanca, Santander", "Girón, Santander", "Piedecuesta, Santander"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
        <Field className="sm:col-span-2">
          <Label htmlFor="cp-dir">Dirección o ubicación del proyecto</Label>
          <Input id="cp-dir" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
          <Ayuda>En la publicación se muestra la zona.</Ayuda>
        </Field>
      </div>
      <div className="flex flex-col gap-2.5">
        <b>Confirma la ubicación</b>
        <div className="relative h-[220px] overflow-hidden rounded-xl bg-[linear-gradient(135deg,#EDEFF1,#D9DDE1)]">
          <svg viewBox="0 0 600 220" preserveAspectRatio="none" fill="none" stroke="#FFFFFF" strokeWidth={10} aria-hidden className="absolute inset-0 size-full">
            <path d="M-10 150L240 110 420 150 610 90" />
            <path d="M180 -10L240 110 200 230" />
            <path d="M420 -10L420 150 470 230" />
            <path d="M-10 60L120 40 300 60 610 30" strokeWidth={6} />
          </svg>
          <span aria-hidden className="absolute top-[42%] left-[52%] flex size-11 -translate-x-1/2 -translate-y-full -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] bg-primary shadow-[0_6px_16px_rgb(26_28_30/0.35)]">
            <i className="size-3.5 rounded-full bg-background" />
          </span>
          <span className="absolute bottom-3.5 left-3.5 max-w-[calc(100%-28px)] truncate rounded-lg bg-background px-3 py-2 font-semibold shadow-[0_4px_12px_rgb(26_28_30/0.18)]">
            {direccion || "Escribe la dirección"} · {ciudadCorta}
          </span>
        </div>
      </div>
    </div>,

    /* 2 · Zonas y descripción */
    <div key="1" className="flex flex-col gap-[22px]">
      {titulo("Cómo es el proyecto", "Cuenta qué lo hace especial y qué hay cerca. Esto es lo que lee quien decide.")}
      <div className="flex flex-col gap-2.5">
        <Label htmlFor="cp-desc">Descripción</Label>
        <textarea id="cp-desc" rows={4} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className={textarea} />
        <Ayuda>Mínimo 120 caracteres. No incluyas teléfonos ni correos.</Ayuda>
      </div>
      <div className={grid3}>
        <Field>
          <Label id="cp-torres2">Torres</Label>
          <Contador id="cp-torres2" label="Torres" value={torres} onChange={(n) => setTorres(Math.max(1, n))} />
        </Field>
        <Field>
          <Label id="cp-pisos">Pisos por torre</Label>
          <Contador id="cp-pisos" label="Pisos" value={pisos} onChange={(n) => setPisos(Math.max(1, n))} />
        </Field>
        <Field>
          <Label>Unidades en total</Label>
          <Input readOnly value={unidadesTotal ? String(unidadesTotal) : "Se calcula con las tipologías"} />
        </Field>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-bold">Zonas comunes</legend>
        <div className="grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))]">
          {zonasComunes.map((z) => (
            <label key={z} className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap">
              <Checkbox
                checked={zonas.includes(z)}
                onCheckedChange={(c) => setZonas((l) => (c ? [...l, z] : l.filter((x) => x !== z)))}
              />
              {z}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2.5">
        <b>Qué hay cerca</b>
        <div className="flex flex-wrap items-center gap-2.5">
          {cerca.map((c) => (
            <span key={c} className="flex items-center gap-2 rounded-full border border-border bg-accent py-1 pr-1.5 pl-3.5 font-semibold">
              {c}
              <button type="button" aria-label={`Quitar ${c}`} onClick={() => setCerca((l) => l.filter((x) => x !== c))} className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-border">
                <X aria-hidden className="size-4" />
              </button>
            </span>
          ))}
        </div>
        {cerca.length < MAX_CERCA && (
          <div className="flex flex-wrap items-center gap-3">
            <Input
              aria-label="Agregar un lugar cercano"
              placeholder="Por ejemplo, Colegio a 5 min"
              value={cercaNueva}
              onChange={(e) => setCercaNueva(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && cercaNueva.trim()) {
                  e.preventDefault()
                  setCerca((l) => [...l, cercaNueva.trim()])
                  setCercaNueva("")
                }
              }}
              className="w-auto min-w-64"
            />
            <Button
              variant="outline"
              type="button"
              disabled={!cercaNueva.trim()}
              onClick={() => {
                setCerca((l) => [...l, cercaNueva.trim()])
                setCercaNueva("")
              }}
            >
              + Agregar
            </Button>
          </div>
        )}
        <Ayuda>Hasta {MAX_CERCA} lugares. Ayuda a que el aviso se encuentre mejor.</Ayuda>
      </div>
    </div>,

    /* 3 · Fotos */
    <div key="2" className="flex flex-col gap-[22px]">
      {titulo(
        "Las fotos del proyecto",
        "Muestra el proyecto en general: fachada, zonas comunes y renders. Los planos de cada unidad se suben en el paso de tipologías."
      )}
      <div className="flex flex-col gap-3">
        <b>Renders y fotos del proyecto</b>
        {fotos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {fotos.map((f, i) => (
              <li key={`${f}-${i}`} className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-border">
                <Photo tone={(i % 5) + 1} label={f} />
                {i === 0 && (
                  <Badge variant="brand" className="absolute top-2 left-2">
                    Portada
                  </Badge>
                )}
                <button
                  type="button"
                  aria-label={`Quitar ${f}`}
                  onClick={() => setFotos((l) => l.filter((_, j) => j !== i))}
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
          <b>Arrastra tus imágenes aquí</b>
          <span className="text-muted-foreground">JPG o PNG, hasta 10 MB cada una.</span>
          <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
            Elegir imágenes
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              onChange={(e) => {
                setFotos((l) => [...l, ...Array.from(e.target.files ?? []).map((f) => f.name)])
                setError("")
                e.target.value = ""
              }}
            />
          </label>
        </div>
        <p aria-live="polite">
          <b>
            {fotos.length} de {MIN_FOTOS} imágenes.
          </b>{" "}
          Mínimo {MIN_FOTOS} para enviar a revisión. La primera es la portada.
        </p>
      </div>
      <div className={grid2}>
        <Field>
          <Label htmlFor="cp-recorrido">
            Recorrido virtual <Opcional />
          </Label>
          <Input id="cp-recorrido" value={recorrido} placeholder="https://" onChange={(e) => setRecorrido(e.target.value)} />
          <Ayuda>YouTube, Vimeo o tu plataforma de recorridos.</Ayuda>
        </Field>
        <Field>
          <Label>
            Avance de obra <Opcional />
          </Label>
          <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer self-start")}>
            {avance.length ? `${avance.length} fotos del avance` : "Subir fotos del avance"}
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              onChange={(e) => {
                setAvance(Array.from(e.target.files ?? []).map((f) => f.name))
                e.target.value = ""
              }}
            />
          </label>
          <Ayuda>Para proyectos en construcción: la fecha y las fotos más recientes.</Ayuda>
        </Field>
      </div>
    </div>,

    /* 4 · Tipologías */
    <div key="3" className="flex flex-col gap-[22px]">
      {titulo(
        "Las tipologías del proyecto",
        "Una tipología es un tipo de unidad que se repite. Por cada una agregas sus características, su plano y su precio."
      )}
      <div className="flex flex-col gap-3">
        <b>Tipologías ({tipologias.length})</b>
        <ul className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))]">
          {tipologias.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={i === sel}
                onClick={() => setSel(i)}
                className={cn(
                  "flex w-full cursor-pointer flex-col gap-1 rounded-xl border border-border bg-background p-4 text-left hover:border-primary",
                  i === sel && "border-primary bg-muted shadow-[inset_0_0_0_1px_var(--primary)]"
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <b>{t.nombre || "Sin nombre"}</b>
                  <Badge variant={completa(t) ? "success" : "info"}>
                    {completa(t) ? (i === sel ? "Editando" : "Completa") : "Incompleta"}
                  </Badge>
                </span>
                <span className="text-[14px] text-muted-foreground">
                  {t.areaP || "—"} m² · {t.hab} hab. · {t.banos} baños
                </span>
                <span className="font-semibold">
                  {t.precio ? `Desde ${formatCOP(t.precio).replace(/\.000\.000$/, " M")}` : "Sin precio"}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={agregarTipologia}
              className="flex h-full min-h-[104px] w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-input font-semibold hover:border-primary"
            >
              + Agregar tipología
            </button>
          </li>
        </ul>
      </div>

      <section aria-label={`Editar ${tip.nombre}`} className="flex flex-col gap-[22px] rounded-xl border border-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl">{tip.nombre || "Tipología"}</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" type="button" onClick={duplicar}>
              Duplicar
            </Button>
            <Button variant="outline" size="sm" type="button" disabled={tipologias.length < 2} onClick={eliminar}>
              Eliminar tipología
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <b>Características</b>
          <div className={grid3}>
            <Field>
              <Label htmlFor="cp-t-nombre">Nombre de la tipología</Label>
              <Input id="cp-t-nombre" value={tip.nombre} onChange={(e) => actualizar({ nombre: e.target.value })} />
            </Field>
            <Field>
              <Label htmlFor="cp-t-ap">Área privada (m²)</Label>
              <Input id="cp-t-ap" inputMode="numeric" value={tip.areaP} onChange={(e) => actualizar({ areaP: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field>
              <Label htmlFor="cp-t-ac">Área construida (m²)</Label>
              <Input id="cp-t-ac" inputMode="numeric" value={tip.areaC} onChange={(e) => actualizar({ areaC: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field>
              <Label id="cp-t-hab">Habitaciones</Label>
              <Contador id="cp-t-hab" label="Habitaciones" value={tip.hab} onChange={(n) => actualizar({ hab: n })} />
            </Field>
            <Field>
              <Label id="cp-t-banos">Baños</Label>
              <Contador id="cp-t-banos" label="Baños" value={tip.banos} onChange={(n) => actualizar({ banos: n })} />
            </Field>
            <Field>
              <Label id="cp-t-parq">Parqueaderos</Label>
              <Contador id="cp-t-parq" label="Parqueaderos" value={tip.parq} onChange={(n) => actualizar({ parq: n })} />
            </Field>
            <Field>
              <Label htmlFor="cp-t-balcon">Balcón o terraza</Label>
              <Select id="cp-t-balcon" value={tip.balcon} onChange={(e) => actualizar({ balcon: e.target.value })}>
                {["Sin balcón", "Balcón", "Terraza"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label>Depósito</Label>
              <Segmentado label="Depósito" value={tip.deposito} onChange={(v) => actualizar({ deposito: v })} options={["Sí", "No"] as const} />
            </Field>
            <Field>
              <Label>Alcoba de servicio</Label>
              <Segmentado label="Alcoba de servicio" value={tip.servicio} onChange={(v) => actualizar({ servicio: v })} options={["Sí", "No"] as const} />
            </Field>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <b>Plano</b>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-dashed border-input bg-muted/40 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent">
              <FileText aria-hidden className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
              <b>{tip.plano || "Sin plano todavía"}</b>
              <span className="text-muted-foreground">PDF o imagen del plano de esta tipología.</span>
            </div>
            <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
              {tip.plano ? "Cambiar plano" : "Subir plano"}
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png"
                className="sr-only"
                aria-label="Subir plano de la tipología"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) actualizar({ plano: f.name })
                }}
              />
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <b>Precio</b>
          <div className={grid3}>
            <Field>
              <Label htmlFor="cp-t-precio">Precio desde</Label>
              <MoneyInput id="cp-t-precio" value={tip.precio} onChange={(n) => actualizar({ precio: n })} />
            </Field>
            <Field>
              <Label htmlFor="cp-t-unid">Unidades disponibles</Label>
              <Input id="cp-t-unid" inputMode="numeric" value={tip.unidades} onChange={(e) => actualizar({ unidades: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field>
              <Label htmlFor="cp-t-sep">Valor de la separación</Label>
              <MoneyInput id="cp-t-sep" value={tip.separacion} onChange={(n) => actualizar({ separacion: n })} />
            </Field>
          </div>
        </div>
      </section>

      <section aria-label="Forma de pago del proyecto" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-xl">Forma de pago del proyecto</h3>
          <Ayuda>Aplica a todas las tipologías.</Ayuda>
        </div>
        <div className={grid3}>
          <Field>
            <Label htmlFor="cp-ci">Cuota inicial</Label>
            <Select id="cp-ci" value={cuotaInicial} onChange={(e) => setCuotaInicial(e.target.value)}>
              {["20 % del valor", "30 % del valor", "40 % del valor"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="cp-co">Cuotas durante la obra</Label>
            <Select id="cp-co" value={cuotasObra} onChange={(e) => setCuotasObra(e.target.value)}>
              {["12 cuotas mensuales", "24 cuotas mensuales", "36 cuotas mensuales"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="cp-fid">Entidad fiduciaria</Label>
            <Input id="cp-fid" value={fiduciaria} onChange={(e) => setFiduciaria(e.target.value)} />
          </Field>
        </div>
        <div className="grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))]">
          {(
            [
              ["Acepta crédito hipotecario", credito, setCredito],
              ["Acepta leasing habitacional", leasing, setLeasing],
              ["Aplica a subsidios de vivienda", subsidios, setSubsidios],
              ["Aplica ahorro programado (AFC)", ahorro, setAhorro],
            ] as const
          ).map(([t, v, set]) => (
            <label key={t} className="flex cursor-pointer items-center gap-2.5">
              <Checkbox checked={v} onCheckedChange={(c) => set(!!c)} />
              {t}
            </label>
          ))}
        </div>
      </section>
      <Note title="Serrano confirma las condiciones">
        Al aprobar tu proyecto, tu asesor revisa contigo los precios, los beneficios y las comisiones antes de publicarlo.
      </Note>
    </div>,

    /* 5 · Documentos */
    <div key="4" className="flex flex-col gap-[22px]">
      {titulo(
        "Documentos del proyecto y de la constructora",
        "Serrano los usa para comprobar que el proyecto puede venderse. Solo Serrano los ve."
      )}
      <div>
        <b>Del proyecto</b>
        {docsProyecto.map(([t, d]) => (
          <Fragment key={t}>{fila(t, d)}</Fragment>
        ))}
      </div>
      <div>
        <b>De la constructora</b>
        {docsConstructora.map(([t, d]) => (
          <Fragment key={t}>{fila(t, d)}</Fragment>
        ))}
      </div>
      <Note title="¿No tienes algún documento?">
        Puedes enviar el proyecto igual: tu asesor te ayuda a completarlo durante la revisión. La lista exacta la confirma Serrano.
      </Note>
    </div>,

    /* 6 · Agenda */
    <div key="5" className="flex flex-col gap-[22px]">
      {titulo("Cuándo pueden visitar la sala de ventas", "Elige cómo quieres participar en las visitas.")}
      <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-center gap-2.5 font-bold whitespace-nowrap">
          <Checkbox checked={acompano} onCheckedChange={(c) => setAcompano(!!c)} />
          Quiero acompañar las visitas
        </label>
        <Ayuda>El asesor de Serrano siempre atiende. Elige los horarios en que tú puedes acompañar.</Ayuda>
      </div>
      {acompano && (
        <>
          <Field>
            <Label htmlFor="cp-sala">Dónde se atiende</Label>
            <Input id="cp-sala" value={sala} onChange={(e) => setSala(e.target.value)} />
            <Ayuda>La dirección que verán las personas al agendar.</Ayuda>
          </Field>
          <div className="flex flex-col gap-1">
            <b>Días y horarios</b>
            <div>
              {dias.map((d, i) => (
                <div key={d.nombre} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border py-3 first:border-t-0">
                  <label className="flex w-36 cursor-pointer items-center gap-2.5 whitespace-nowrap">
                    <Checkbox
                      checked={d.on}
                      onCheckedChange={(c) => setDias((l) => l.map((x, j) => (j === i ? { ...x, on: !!c } : x)))}
                    />
                    <b>{d.nombre}</b>
                  </label>
                  {d.on ? (
                    <div className="flex min-w-[260px] flex-1 items-center gap-2.5 max-[420px]:basis-full [&_select]:min-w-0 [&_select]:flex-1">
                      <Select
                        aria-label={`${d.nombre}: desde`}
                        value={d.desde}
                        onChange={(e) => setDias((l) => l.map((x, j) => (j === i ? { ...x, desde: Number(e.target.value) } : x)))}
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
                        onChange={(e) => setDias((l) => l.map((x, j) => (j === i ? { ...x, hasta: Number(e.target.value) } : x)))}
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
                    <span className="text-muted-foreground">No atiendo este día</span>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDias((l) => l.map((x) => ({ ...x, on: true, desde: l[0].desde, hasta: l[0].hasta })))}
              className="mt-1.5 cursor-pointer self-start font-semibold underline underline-offset-4"
            >
              Copiar el horario del lunes a todos los días
            </button>
          </div>
          <div className={grid3}>
            <Field>
              <Label htmlFor="cp-dur">Duración de cada visita</Label>
              <Select id="cp-dur" value={duracion} onChange={(e) => setDuracion(Number(e.target.value))}>
                {[30, 45, 60, 90].map((n) => (
                  <option key={n} value={n}>
                    {n === 60 ? "1 hora" : n === 90 ? "1 hora y media" : `${n} minutos`}
                  </option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label id="cp-sim">Visitas al mismo tiempo</Label>
              <Contador id="cp-sim" label="Visitas al mismo tiempo" value={simultaneas} onChange={(n) => setSimultaneas(Math.max(1, n))} />
              <Ayuda>Cuántos grupos se pueden atender en una misma franja.</Ayuda>
            </Field>
            <Field>
              <Label htmlFor="cp-avi">Aviso mínimo</Label>
              <Select id="cp-avi" value={aviso} onChange={(e) => setAviso(e.target.value)}>
                {["2 horas antes", "12 horas antes", "24 horas antes", "48 horas antes"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="flex flex-col gap-2.5">
            <b>Fechas en las que no puedes acompañar</b>
            <div className="flex flex-wrap items-center gap-2.5">
              {fechas.map((f) => (
                <span key={f} className="flex items-center gap-2 rounded-full border border-border bg-accent py-1 pr-1.5 pl-3.5 font-semibold">
                  {f}
                  <button type="button" aria-label={`Quitar ${f}`} onClick={() => setFechas((l) => l.filter((x) => x !== f))} className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-border">
                    <X aria-hidden className="size-4" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-2">
                <Input type="date" aria-label="Agregar fecha" value={fechaNueva} onChange={(e) => setFechaNueva(e.target.value)} className="w-auto" />
                <Button
                  variant="outline"
                  type="button"
                  disabled={!fechaNueva}
                  onClick={() => {
                    if (fechaNueva && !fechas.includes(fechaNueva)) setFechas((l) => [...l, fechaNueva])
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
        <Label htmlFor="cp-ind">
          Indicaciones para el asesor <Opcional />
        </Label>
        <textarea id="cp-ind" rows={2} value={indicaciones} onChange={(e) => setIndicaciones(e.target.value)} className={textarea} />
      </div>
    </div>,

    /* 7 · Revisión */
    <div key="6" className="flex flex-col gap-[22px]">
      {titulo("Revisa y envía a Serrano", "Mira que todo esté bien. Después de enviar, Serrano revisa el proyecto antes de publicarlo.")}
      <Resumen titulo="Datos del proyecto" paso={0} ir={ir}>
        <Datos
          items={[
            ["Nombre", nombre || "—"],
            ["Constructora", constructora || "—"],
            ["Etapa", etapa],
            ["Entrega", etapa === "Entrega inmediata" ? "Inmediata" : entrega],
            ["Torres", String(torres)],
            ["Ciudad", ciudadCorta],
          ]}
        />
      </Resumen>
      <Resumen titulo="Zonas y descripción" paso={1} ir={ir}>
        <p>{descripcion.length > 140 ? `${descripcion.slice(0, 140)}…` : descripcion}</p>
        <p className="text-muted-foreground">
          Zonas comunes: {zonas.length} de {zonasComunes.length} · Cerca: {cerca.length} lugares
        </p>
      </Resumen>
      <Resumen titulo="Fotos del proyecto" paso={2} ir={ir}>
        <p>{fotos.length} imágenes{avance.length ? ` · ${avance.length} del avance de obra` : ""}</p>
      </Resumen>
      <Resumen titulo={`Tipologías (${tipologias.length})`} paso={3} ir={ir}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="text-muted-foreground">
                {["Tipología", "Área", "Hab.", "Plano", "Unidades", "Precio desde"].map((h) => (
                  <th key={h} scope="col" className="py-1.5 pr-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tipologias.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <td className="py-2 pr-3 font-semibold">{t.nombre}</td>
                  <td className="py-2 pr-3">{t.areaP || "—"} m²</td>
                  <td className="py-2 pr-3">{t.hab}</td>
                  <td className="py-2 pr-3">{t.plano ? "✓" : "Falta"}</td>
                  <td className="py-2 pr-3">{t.unidades || "—"}</td>
                  <td className="py-2 pr-3">{t.precio ? formatCOP(t.precio) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Resumen>
      <Resumen titulo="Forma de pago" paso={3} ir={ir}>
        <Datos
          items={[
            ["Cuota inicial", cuotaInicial.replace(" del valor", "")],
            ["Cuotas durante la obra", cuotasObra.replace(" cuotas mensuales", "")],
            ["Fiduciaria", fiduciaria || "—"],
          ]}
        />
      </Resumen>
      <Resumen titulo="Documentos" paso={4} ir={ir}>
        <Datos
          items={[
            ["Subidos", `${todosDocs.filter(([t]) => subidos[t]).length} de ${todosDocs.length}`],
            ["Falta", String(todosDocs.filter(([t, , o]) => o && !subidos[t]).length)],
            ["Opcional", String(todosDocs.filter(([t, , o]) => !o && !subidos[t]).length)],
          ]}
        />
      </Resumen>
      <Resumen titulo="Agenda de visitas" paso={5} ir={ir}>
        <Datos
          items={
            acompano
              ? [
                  ["Días", dias.filter((d) => d.on).map((d) => d.nombre.slice(0, 3)).join(", ") || "Ninguno"],
                  ["Horario", `${hora(dias.find((d) => d.on)?.desde ?? 600)} a ${hora(dias.find((d) => d.on)?.hasta ?? 1080)}`],
                  ["Cada visita", duracion === 60 ? "1 hora" : `${duracion} minutos`],
                  ["Visitas al tiempo", String(simultaneas)],
                ]
              : [["Acompañas", "No, atiende solo el asesor"]]
          }
        />
      </Resumen>
      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox checked={declaro} onCheckedChange={(c) => setDeclaro(!!c)} />
        <span>
          Declaro que represento a la constructora o tengo autorización para ofertar este proyecto, y que la información es verdadera.
        </span>
      </label>
    </div>,
  ]

  /* ---------- Panel lateral ---------- */
  const primerosDias = dias.filter((d) => d.on).slice(0, 3)
  const franjas = (d: Dia) => {
    const out: string[] = []
    for (let m = d.desde; m + duracion <= d.hasta && out.length < 4; m += duracion) out.push(hora(m))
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
        title={editar ? "Editar proyecto" : "Nuevo proyecto"}
        subtitle={`Paso ${paso + 1} de 7 · se guarda automáticamente`}
      />

      {observaciones && observaciones.length > 0 && (
        <section
          aria-labelledby="cp-obs"
          className="flex flex-col gap-3 rounded-xl border-2 border-primary bg-accent px-5 py-[18px]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <TriangleAlert aria-hidden className="size-5" />
            </span>
            <div className="flex flex-col">
              <b id="cp-obs" className="text-lg">
                Serrano pidió {observaciones.length} {observaciones.length === 1 ? "ajuste" : "ajustes"} antes de publicar
              </b>
              {revisadoPor && <span className="text-muted-foreground">{revisadoPor}</span>}
            </div>
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {observaciones.map((o) => (
              <li key={o.paso} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-background px-4 py-3">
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
                    now && "border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_rgb(26_28_30/0.12)]"
                  )}
                >
                  {done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : k + 1}
                </span>
                <b className={cn("text-[14px] font-medium max-md:hidden", now && "font-semibold")}>{p}</b>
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
              <div key={o.paso} role="note" className="flex items-start gap-3 rounded-xl border-l-[6px] border-primary bg-accent px-[18px] py-4">
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <b>Lo que pidió Serrano en este paso</b>
                  <span>{o.texto}</span>
                </div>
              </div>
            ))}
          {contenido[paso]}

          {error && (
            <p role="alert" className="font-semibold text-destructive">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            {paso > 0 || editar ? (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                {editar && (
                  <Link href="/plataforma/vender" className={cn(buttonVariants({ variant: "ghost" }), "max-sm:w-full")}>
                    Cancelar
                  </Link>
                )}
                {paso > 0 && (
                  <Button variant="ghost" onClick={() => ir(paso - 1)} className="max-sm:w-full">
                    ← Atrás
                  </Button>
                )}
              </div>
            ) : (
              <span className="max-sm:hidden" />
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <Link href="/plataforma/vender" className={cn(buttonVariants({ variant: "outline" }), "max-sm:w-full")}>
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
            <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-border bg-accent px-5 py-4">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Info aria-hidden className="size-5" />
              </span>
              <b className="text-lg">Qué pasa al enviar</b>
              <span>
                {editar ? (
                  <>Tus cambios <b>no se publican</b> todavía. Serrano los revisa en 1 a 2 días hábiles y te avisa si los aprueba o si necesita ajustes.</>
                ) : (
                  <>Tu proyecto queda creado pero <b>no se publica</b>. Serrano lo revisa en 1 a 2 días hábiles y te avisa si lo aprueba o si necesita ajustes.</>
                )}
              </span>
            </div>
          ) : (
            <Note title={paso === 5 ? "El asesor siempre atiende" : "Serrano revisa antes de publicar"}>
              {paso === 5
                ? "Estos son los horarios en que tú puedes acompañar. Cada visita agendada te llega como aviso."
                : editar
                  ? "Actualizas tu publicación y envías los cambios. Se publican cuando Serrano los aprueba."
                  : "Creas tu proyecto y lo envías. Se publica solo cuando Serrano lo aprueba."}
            </Note>
          )}

          {paso < 2 && (
            <Card className="gap-3">
              <div className="flex items-center gap-4">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-xl">
                  <Photo tone={1} label={nombre} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[19px]">{nombre || "Tu proyecto"}</h3>
                  <span className="text-muted-foreground">{ciudad} · Proyecto</span>
                </div>
              </div>
              <div>
                <Badge variant="secondary">Borrador</Badge>
              </div>
            </Card>
          )}

          {paso === 2 && (
            <Card>
              <h3 className="text-[19px]">Para buenas imágenes</h3>
              <ul className="flex flex-col">
                {["Renders y fotos de buena calidad", "Fachada, zonas comunes y entorno", "Horizontales, sin marcas de agua"].map((t) => (
                  <li key={t} className="border-t border-border py-3 first:border-t-0">
                    {t}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {paso === 3 && (
            <Card>
              <h3 className="text-[19px]">Resumen de tipologías</h3>
              <ul className="flex flex-col">
                {[
                  ["Tipologías", String(tipologias.length)],
                  ["Unidades en total", String(unidadesTotal)],
                  ["Áreas", areas.length ? `${Math.min(...areas)} a ${Math.max(...areas)} m²` : "—"],
                  ["Precio desde", isFinite(precioDesde) && precioDesde ? formatCOP(precioDesde) : "—"],
                  ["Planos", `${conPlano} de ${tipologias.length}`],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0">
                    <span className="text-muted-foreground">{k}</span>
                    <b>{v}</b>
                  </li>
                ))}
              </ul>
              <span className="text-muted-foreground">
                El “precio desde” del proyecto es el más bajo de las tipologías.
              </span>
            </Card>
          )}

          {paso === 5 && acompano && (
            <Card className="gap-3.5">
              <h3 className="text-[19px]">Así verán tu agenda</h3>
              <span className="text-muted-foreground">Los próximos horarios disponibles.</span>
              {primerosDias.map((d) => (
                <div key={d.nombre} className="flex flex-col gap-2">
                  <b>{d.nombre}</b>
                  <div className="flex flex-wrap gap-2">
                    {franjas(d).map((f) => (
                      <span key={f} className="rounded-lg border border-border bg-accent px-3 py-1.5 text-[14px] font-semibold">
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
                <li key={p} className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0">
                  {p}
                  <span className={cn("text-muted-foreground", k < paso && "text-success")}>
                    {k < paso ? "✓ Listo" : k === paso ? "En curso" : "Pendiente"}
                  </span>
                </li>
              ))}
            </ul>
            <span className="text-muted-foreground">Se guarda solo cada vez que continúas.</span>
          </Card>
        </aside>
      </div>
    </>
  )
}
