"use client"

import Link from "@/components/site/link"
import {
  Check,
  Download,
  FileText,
  Info,
  Plus,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react"
import { Fragment, useEffect, useState } from "react"

import { Photo } from "@/components/photo"
import {
  Ayuda,
  Contador,
  Datos,
  Note,
  Resumen,
  Segmentado,
  textarea,
} from "@/components/platform/crear-inmueble"
import { COMISIONES, NOTARIALES, RETENCION } from "@/lib/gastos"
import { PublicarFinal } from "@/components/platform/publicar-final"
import { crearPub } from "@/lib/publicaciones"
import { correoValido, zonaDe } from "@/lib/publicar"
import { leerSesion, useTipoCliente } from "@/lib/session"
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
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

const pasos = [
  "Proyecto",
  "Tipologías y precios",
  "Contacto y representante",
  "Documentos y fotos",
  "Resumen",
]
const PODER = "Poder del representante legal"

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
  [
    "Certificado de tradición del lote",
    "Máximo 30 días de expedido · PDF",
    true,
  ],
  [
    "Certificado de la fiduciaria",
    "Que confirme la fiducia del proyecto · PDF",
    true,
  ],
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

/**
 * Una fila dice dónde está una tipología y cuánto cuesta allí.
 * Si la misma tipología vale distinto en otros pisos, se agrega otra fila.
 */
type Fila = {
  id: number
  /** 0 = todas las torres. */
  torre: number
  desde: number
  hasta: number
  /** Números del apartamento en el piso, separados por coma: "01, 02". */
  aptos: string
  precio: number
}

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
  admin: number
  filas: Fila[]
}

const tipologiasIniciales: Tipologia[] = [
  {
    id: 1,
    nombre: "Tipo A",
    areaP: "62",
    areaC: "68",
    hab: 2,
    banos: 2,
    parq: 1,
    balcon: "Balcón",
    deposito: "No",
    servicio: "No",
    plano: "plano-tipo-a.pdf",
    admin: 310_000,
    filas: [
      {
        id: 1,
        torre: 0,
        desde: 2,
        hasta: 6,
        aptos: "01, 02",
        precio: 345_000_000,
      },
      {
        id: 2,
        torre: 0,
        desde: 7,
        hasta: 12,
        aptos: "01, 02",
        precio: 362_000_000,
      },
    ],
  },
  {
    id: 2,
    nombre: "Tipo B",
    areaP: "85",
    areaC: "92",
    hab: 3,
    banos: 2,
    parq: 1,
    balcon: "Balcón",
    deposito: "Sí",
    servicio: "No",
    plano: "plano-tipo-b.pdf",
    admin: 380_000,
    filas: [
      {
        id: 3,
        torre: 0,
        desde: 2,
        hasta: 6,
        aptos: "03, 04",
        precio: 450_000_000,
      },
      {
        id: 4,
        torre: 0,
        desde: 7,
        hasta: 12,
        aptos: "03, 04",
        precio: 472_000_000,
      },
    ],
  },
  {
    id: 3,
    nombre: "Tipo C",
    areaP: "108",
    areaC: "118",
    hab: 3,
    banos: 3,
    parq: 2,
    balcon: "Terraza",
    deposito: "Sí",
    servicio: "Sí",
    plano: "",
    admin: 460_000,
    filas: [
      {
        id: 5,
        torre: 0,
        desde: 10,
        hasta: 12,
        aptos: "05",
        precio: 590_000_000,
      },
    ],
  },
]

const listaAptos = (s: string) =>
  s
    .split(/[\s,;]+/)
    .map((x) => x.replace(/\D/g, ""))
    .filter(Boolean)
    .map((x) => x.padStart(2, "0"))

const filaValida = (f: Fila, torres: number, pisos: number) =>
  f.desde >= 1 &&
  f.hasta >= f.desde &&
  f.hasta <= pisos &&
  f.torre <= torres &&
  listaAptos(f.aptos).length > 0 &&
  f.precio > 0

const completa = (t: Tipologia, torres: number, pisos: number) =>
  t.nombre.trim().length > 0 &&
  Number(t.areaP) > 0 &&
  t.filas.length > 0 &&
  t.filas.every((f) => filaValida(f, torres, pisos))

/** Cuántos inmuebles genera una fila. */
const cuenta = (f: Fila, torres: number) =>
  Math.max(0, f.hasta - f.desde + 1) *
  listaAptos(f.aptos).length *
  (f.torre === 0 ? torres : 1)

const textoPisos = (f: Fila) =>
  f.desde === f.hasta ? `piso ${f.desde}` : `pisos ${f.desde} a ${f.hasta}`
const textoTorre = (f: Fila) =>
  f.torre === 0 ? "Todas las torres" : `Torre ${f.torre}`
const corto = (n: number) => formatCOP(n).replace(/\.000\.000$/, " M")

const pct = (n: number) =>
  (n * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })

const grid3 =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc((100%_-_40px)/3))),1fr))]"
const grid2 =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]"

export function CrearProyecto({
  editar,
  observaciones,
  validadoEl,
}: {
  /** Si se edita un proyecto ya creado: cambia el título y se puede cancelar o regresar. */
  editar?: boolean
  observaciones?: { paso: number; texto: string }[]
  validadoEl?: string
}) {
  const [paso, setPaso] = useState(0)
  const [enviado, setEnviado] = useState(false)
  /* Número con el que quedó guardada la publicación nueva. */
  const [idNueva, setIdNueva] = useState("")
  const tipoCuenta = useTipoCliente()
  const [error, setError] = useState("")

  // 1 · Proyecto
  const [nombre, setNombre] = useState("Reserva de Piedecuesta")
  const [constructora, setConstructora] = useState("Constructora Prisma")
  const [etapa, setEtapa] = useState<
    "Sobre planos" | "En construcción" | "Entrega inmediata"
  >("Sobre planos")
  const [entrega, setEntrega] = useState("Diciembre de 2027")
  const [ciudad, setCiudad] = useState("Piedecuesta, Santander")
  const [comuna, setComuna] = useState("")
  const [barrio, setBarrio] = useState("Centro")
  const [direccion, setDireccion] = useState("Carrera 8 con Calle 12")
  const [estrato, setEstrato] = useState("4")
  const [torres, setTorres] = useState(2)
  const [pisos, setPisos] = useState(12)
  const [descripcion, setDescripcion] = useState(
    "Proyecto de dos torres en Piedecuesta, a pocos minutos del casco urbano y de las principales vías. Apartamentos de dos y tres alcobas, con balcón y zonas comunes pensadas para la familia."
  )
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

  // 2 · Tipologías y precios
  const [tipologias, setTipologias] = useState<Tipologia[]>(tipologiasIniciales)
  const [sel, setSel] = useState(0)
  const [verUnidades, setVerUnidades] = useState(false)
  const [separacion, setSeparacion] = useState(5_000_000)
  const [cuotaInicial, setCuotaInicial] = useState("30 % del valor")
  const [cuotasObra, setCuotasObra] = useState("24 cuotas mensuales")
  const [fiduciaria, setFiduciaria] = useState("Fiduciaria Santander")
  const [credito, setCredito] = useState(true)
  const [leasing, setLeasing] = useState(true)
  const [subsidios, setSubsidios] = useState(true)
  const [ahorro, setAhorro] = useState(false)

  // 3 · Contacto y representante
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

  // 4 · Documentos y fotos
  const [fotos, setFotos] = useState<string[]>([])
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
    setError("")
  }
  function descargar(titulo: string, nombreArchivo: string) {
    const blob =
      archivos[titulo] ??
      new Blob([`Documento de ejemplo: ${titulo}`], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = archivos[titulo]
      ? nombreArchivo
      : nombreArchivo.replace(/\.\w+$/, ".txt")
    a.click()
    URL.revokeObjectURL(url)
  }

  // 5 · Resumen
  const [declaro, setDeclaro] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [paso, enviado])

  const aPropio = propio === "Sí"
  const ciudadCorta = ciudad.split(",")[0]
  const tip = tipologias[Math.min(sel, tipologias.length - 1)]

  /* Inmuebles que resultan de las tipologías: así se identifica cada uno. */
  const unidades = tipologias
    .flatMap((t) =>
      t.filas.flatMap((f) => {
        if (!filaValida(f, torres, pisos)) return []
        const lista =
          f.torre === 0
            ? Array.from({ length: torres }, (_, i) => i + 1)
            : [f.torre]
        return lista.flatMap((torre) =>
          Array.from(
            { length: f.hasta - f.desde + 1 },
            (_, p) => f.desde + p
          ).flatMap((piso) =>
            listaAptos(f.aptos).map((a) => ({
              torre,
              piso,
              apto: `${piso}${a}`,
              tipologia: t.nombre,
              precio: f.precio,
            }))
          )
        )
      })
    )
    .sort(
      (a, b) =>
        a.torre - b.torre || a.piso - b.piso || a.apto.localeCompare(b.apto)
    )
  const repetido = (() => {
    const visto = new Set<string>()
    for (const u of unidades) {
      const k = `${u.torre}-${u.apto}`
      if (visto.has(k)) return u
      visto.add(k)
    }
    return null
  })()
  const total = tipologias.reduce(
    (a, t) => a + t.filas.reduce((b, f) => b + cuenta(f, torres), 0),
    0
  )
  const precios = tipologias
    .flatMap((t) => t.filas.map((f) => f.precio))
    .filter((n) => n > 0)
  const precioDesde = precios.length ? Math.min(...precios) : 0
  const precioHasta = precios.length ? Math.max(...precios) : 0
  const areas = tipologias.map((t) => Number(t.areaP)).filter((n) => n > 0)
  const conPlano = tipologias.filter((t) => t.plano).length

  function actualizar(patch: Partial<Tipologia>) {
    setTipologias((l) => l.map((t, i) => (i === sel ? { ...t, ...patch } : t)))
  }
  const idFila = () =>
    Math.max(0, ...tipologias.flatMap((t) => t.filas.map((f) => f.id))) + 1
  function actualizarFila(id: number, patch: Partial<Fila>) {
    actualizar({
      filas: tip.filas.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    })
  }
  function agregarFila() {
    const ultima = tip.filas[tip.filas.length - 1]
    actualizar({
      filas: [
        ...tip.filas,
        {
          id: idFila(),
          torre: ultima?.torre ?? 0,
          desde: ultima ? Math.min(pisos, ultima.hasta + 1) : 1,
          hasta: pisos,
          aptos: ultima?.aptos ?? "",
          precio: ultima?.precio ?? 0,
        },
      ],
    })
  }
  function quitarFila(id: number) {
    if (tip.filas.length < 2) return
    actualizar({ filas: tip.filas.filter((f) => f.id !== id) })
  }
  function agregarTipologia() {
    const id = Math.max(0, ...tipologias.map((t) => t.id)) + 1
    setTipologias((l) => [
      ...l,
      {
        id,
        nombre: `Tipo ${String.fromCharCode(64 + l.length + 1)}`,
        areaP: "",
        areaC: "",
        hab: 2,
        banos: 2,
        parq: 1,
        balcon: "Sin balcón",
        deposito: "No",
        servicio: "No",
        plano: "",
        admin: 0,
        filas: [
          {
            id: idFila(),
            torre: 0,
            desde: 1,
            hasta: pisos,
            aptos: "",
            precio: 0,
          },
        ],
      },
    ])
    setSel(tipologias.length)
  }
  function duplicar() {
    const id = Math.max(0, ...tipologias.map((t) => t.id)) + 1
    let n = idFila()
    setTipologias((l) => [
      ...l,
      {
        ...tip,
        id,
        nombre: `${tip.nombre} (copia)`,
        filas: tip.filas.map((f) => ({ ...f, id: n++ })),
      },
    ])
    setSel(tipologias.length)
  }
  function eliminar() {
    if (tipologias.length < 2) return
    setTipologias((l) => l.filter((_, i) => i !== sel))
    setSel(0)
  }

  /* Lo que se revisa al enviar y lo que después se ve en «Estado». */
  const datosProyecto: [string, string][] = [
    ["Nombre", nombre || "—"],
    ["Constructora", constructora || "—"],
    ["Etapa", etapa],
    ["Entrega", etapa === "Entrega inmediata" ? "Inmediata" : entrega],
    ["Ciudad", ciudadCorta],
    ["Barrio", barrio || "—"],
    ["Torres", String(torres)],
    ["Pisos por torre", String(pisos)],
    ["Zonas comunes", `${zonas.length} de ${zonasComunes.length}`],
  ]
  const datosPrecio: [string, string][] = [
    ["Separación", formatCOP(separacion)],
    ["Cuota inicial", cuotaInicial.replace(" del valor", "")],
    ["Cuotas durante la obra", cuotasObra.replace(" cuotas mensuales", "")],
    ["Fiduciaria", fiduciaria || "—"],
  ]
  const datosContacto: [string, string][] = [
    ["Contacto", `${nombreC} ${apellidoC}`.trim() || "—"],
    ["Correo", correoC || "—"],
    ["Teléfono", telC || "—"],
    [
      "Representante legal",
      aPropio ? "Tú" : `${nombreP} ${apellidoP}`.trim() || "—",
    ],
    ...(!aPropio
      ? ([["Documento", `${tipoDocP} ${docP}`]] as [string, string][])
      : []),
  ]
  const datosDocs: [string, string][] = [
    [
      "Documentos",
      `${todosDocs.filter(([t]) => subidos[t]).length} de ${todosDocs.length}`,
    ],
    ["Falta", String(todosDocs.filter(([t, , o]) => o && !subidos[t]).length)],
    ...(!aPropio
      ? ([["Poder", subidos[PODER] ? "Subido" : "Falta"]] as [string, string][])
      : []),
    [
      "Fotografías",
      fotos.length ? `${fotos.length} subidas` : "Sin fotos por ahora",
    ],
  ]

  function validar(): string {
    if (paso === 0) {
      if (nombre.trim().length < 3) return "Escribe el nombre del proyecto."
      if (constructora.trim().length < 2)
        return "Escribe el nombre de la constructora."
      if (barrio.trim().length < 2) return "Escribe el barrio."
      if (direccion.trim().length < 5)
        return "Escribe la dirección del proyecto."
      if (descripcion.trim().length < 120)
        return `La descripción necesita mínimo 120 caracteres. Llevas ${descripcion.trim().length}.`
    }
    if (paso === 1) {
      if (!tipologias.length) return "Agrega al menos una tipología."
      const mala = tipologias.findIndex((t) => !completa(t, torres, pisos))
      if (mala >= 0) {
        setSel(mala)
        const t = tipologias[mala]
        if (!t.nombre.trim() || !(Number(t.areaP) > 0))
          return `Completa la tipología ${t.nombre || mala + 1}: nombre y área privada.`
        return `Revisa los pisos y precios de ${t.nombre}: cada fila necesita pisos dentro de 1 a ${pisos}, los números de apartamento y el precio.`
      }
      if (repetido)
        return `La torre ${repetido.torre} tiene el apartamento ${repetido.apto} en dos tipologías. Cambia los números de apartamento.`
    }
    if (paso === 2) {
      if (nombreC.trim().length < 2) return "Escribe tu nombre."
      if (apellidoC.trim().length < 2) return "Escribe tu apellido."
      if (!correoValido(correoC))
        return "Escribe tu correo: ahí te enviamos el contrato."
      if (telC.replace(/\D/g, "").length < 7) return "Escribe tu teléfono."
      if (!aPropio) {
        if (nombreP.trim().length < 2)
          return "Escribe el nombre del representante legal."
        if (apellidoP.trim().length < 2)
          return "Escribe el apellido del representante legal."
        if (docP.replace(/\D/g, "").length < 5)
          return "Escribe el número de documento del representante legal."
        if (telP.replace(/\D/g, "").length < 7)
          return "Escribe el teléfono del representante legal."
        if (!correoValido(correoP))
          return "Escribe el correo del representante: ahí le enviamos los avisos."
      }
    }
    if (paso === 3) {
      const falta = todosDocs.filter(([t, , o]) => o && !subidos[t]).length
      if (falta)
        return `Para enviar, sube los documentos obligatorios. ${falta === 1 ? "Falta 1" : `Faltan ${falta}`}.`
    }
    if (paso === 3 && !aPropio && !subidos[PODER])
      return "Sube el poder firmado por el representante legal."
    if (paso === 4 && !declaro) return "Marca la declaración para enviar."
    return ""
  }
  function continuar() {
    const e = validar()
    setError(e)
    if (e) return
    if (paso === pasos.length - 1)
      conIdentidad(() => {
        if (!editar)
          setIdNueva(
            crearPub({
              nombre,
              ciudad,
              precio: precioDesde,
              precioDesde: true,
              tipo: "proyecto",
              porcentaje: COMISIONES[tipoCuenta][zonaDe(barrio, direccion)],
              otrosDuenos: [],
              conAsesor: true,
              secciones: [
                { titulo: "Proyecto", items: datosProyecto },
                {
                  titulo: "Tipologías y precios",
                  items: [
                    ["Tipologías", String(tipologias.length)],
                    ["Inmuebles en total", String(total)],
                    ["Precio desde", formatCOP(precioDesde)],
                    ...datosPrecio,
                  ],
                },
                { titulo: "Contacto y representante", items: datosContacto },
                { titulo: "Documentos y fotografías", items: datosDocs },
              ],
            })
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
    return (
      <PublicarFinal
        id={idNueva}
        proyecto
        nombre={nombre}
        ciudad={`${ciudadCorta} · ${total} inmuebles`}
      />
    )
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
            Validamos los cambios al instante. <b>Si pasan</b>, se aplican de
            una vez; si no, sigue en línea la versión anterior y te explicamos
            el motivo.
          </p>
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
            {nombre} · {ciudadCorta} · {total} inmuebles
          </span>
        </Card>
        <div className={grid2}>
          <Card>
            <h2 className="text-xl">Qué sigue</h2>
            <ol aria-label="Estado del proyecto" className="flex flex-col">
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
                Ver mi proyecto
              </Link>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "cursor-pointer"
                )}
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
  function fila(t: string, d: string, id = t) {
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
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {archivo && (
            <Button
              variant="outline"
              type="button"
              onClick={() => descargar(id, archivo)}
            >
              <Download aria-hidden />
              Descargar
            </Button>
          )}
          <label
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer"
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
      </div>
    )
  }

  const titulo = (h: string, p: string) => (
    <div className="flex flex-col gap-1">
      <h2 className="text-[26px] leading-tight">{h}</h2>
      <p className="text-muted-foreground">{p}</p>
    </div>
  )

  /* ---------- Contenido de cada paso ---------- */
  const contenido = [
    /* 1 · Proyecto */
    <div key="0" className="flex flex-col gap-[22px]">
      {titulo(
        "Información del proyecto",
        "Con estos datos las personas encuentran tu proyecto."
      )}

      <div className="flex flex-col gap-2.5">
        <b>Etapa del proyecto</b>
        <Segmentado
          label="Etapa del proyecto"
          value={etapa}
          onChange={setEtapa}
          options={
            ["Sobre planos", "En construcción", "Entrega inmediata"] as const
          }
        />
      </div>

      <div className={grid3}>
        <Field className="sm:col-span-2">
          <Label htmlFor="cp-nombre">Nombre del proyecto</Label>
          <Input
            id="cp-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </Field>
        <Field>
          <Label htmlFor="cp-constructora">Constructora</Label>
          <Input
            id="cp-constructora"
            value={constructora}
            onChange={(e) => setConstructora(e.target.value)}
          />
        </Field>
        <Field>
          <Label htmlFor="cp-ciudad">Ciudad</Label>
          <Select
            id="cp-ciudad"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
          >
            {[
              "Bucaramanga, Santander",
              "Floridablanca, Santander",
              "Girón, Santander",
              "Piedecuesta, Santander",
            ].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
        <Field>
          <Label htmlFor="cp-comuna">
            Comuna
            <Opcional />
          </Label>
          <Input
            id="cp-comuna"
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
          />
        </Field>
        <Field>
          <Label htmlFor="cp-barrio">Barrio</Label>
          <Input
            id="cp-barrio"
            value={barrio}
            onChange={(e) => setBarrio(e.target.value)}
          />
        </Field>
        <Field className="sm:col-span-2">
          <Label htmlFor="cp-dir">Dirección</Label>
          <Input
            id="cp-dir"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
          <Ayuda>
            Solo la verá Serrano; en la publicación se muestra la zona.
          </Ayuda>
        </Field>
        <Field>
          <Label htmlFor="cp-estrato">Estrato</Label>
          <Select
            id="cp-estrato"
            value={estrato}
            onChange={(e) => setEstrato(e.target.value)}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
        </Field>
        {etapa !== "Entrega inmediata" && (
          <Field>
            <Label htmlFor="cp-entrega">Fecha estimada de entrega</Label>
            <Select
              id="cp-entrega"
              value={entrega}
              onChange={(e) => setEntrega(e.target.value)}
            >
              {[
                "Diciembre de 2026",
                "Junio de 2027",
                "Diciembre de 2027",
                "Junio de 2028",
                "Diciembre de 2028",
              ].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
        )}
        <Field>
          <Label id="cp-torres">Torres</Label>
          <Contador
            id="cp-torres"
            label="Torres"
            value={torres}
            onChange={(n) => setTorres(Math.max(1, n))}
          />
        </Field>
        <Field>
          <Label id="cp-pisos">Pisos por torre</Label>
          <Contador
            id="cp-pisos"
            label="Pisos"
            value={pisos}
            onChange={(n) => setPisos(Math.max(1, Math.min(40, n)))}
          />
          <Ayuda>Los pisos definen dónde pones cada tipología.</Ayuda>
        </Field>
      </div>

      <div className="flex flex-col gap-2.5">
        <Label htmlFor="cp-desc">Descripción</Label>
        <textarea
          id="cp-desc"
          rows={4}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className={textarea}
        />
        <Ayuda>Mínimo 120 caracteres. No incluyas teléfonos ni correos.</Ayuda>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-bold">
          Zonas comunes
          <Opcional />
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-x-4 gap-y-3.5">
          {zonasComunes.map((z) => (
            <label
              key={z}
              className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap"
            >
              <Checkbox
                checked={zonas.includes(z)}
                onCheckedChange={(c) =>
                  setZonas((l) => (c ? [...l, z] : l.filter((x) => x !== z)))
                }
              />
              {z}
            </label>
          ))}
        </div>
      </fieldset>
    </div>,

    /* 2 · Tipologías y precios */
    <div key="1" className="flex flex-col gap-[22px]">
      {titulo(
        "Tipologías y precios",
        "Una tipología es un tipo de unidad que se repite. Dices en qué pisos está y cuánto cuesta ahí: así Serrano identifica cada inmueble."
      )}

      <div className="flex flex-col gap-3">
        <b>Tipologías ({tipologias.length})</b>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3">
          {tipologias.map((t, i) => {
            const ok = completa(t, torres, pisos)
            const ps = t.filas.map((f) => f.precio).filter((n) => n > 0)
            return (
              <li key={t.id}>
                <button
                  type="button"
                  aria-pressed={i === sel}
                  onClick={() => setSel(i)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1 rounded-xl border border-border bg-background p-4 text-left hover:border-primary",
                    i === sel &&
                      "border-primary bg-muted shadow-[inset_0_0_0_1px_var(--primary)]"
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <b>{t.nombre || "Sin nombre"}</b>
                    <Badge variant={ok ? "success" : "info"}>
                      {ok
                        ? i === sel
                          ? "Editando"
                          : "Completa"
                        : "Incompleta"}
                    </Badge>
                  </span>
                  <span className="text-[14px] text-muted-foreground">
                    {t.areaP || "—"} m² · {t.hab} hab. · {t.banos} baños
                  </span>
                  <span className="text-[14px] text-muted-foreground">
                    {t.filas.reduce((a, f) => a + cuenta(f, torres), 0)}{" "}
                    inmuebles
                  </span>
                  <span className="font-semibold">
                    {ps.length
                      ? `Desde ${corto(Math.min(...ps))}`
                      : "Sin precio"}
                  </span>
                </button>
              </li>
            )
          })}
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

      <section
        aria-label={`Editar ${tip.nombre}`}
        className="flex flex-col gap-[22px] rounded-xl border border-border p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl">{tip.nombre || "Tipología"}</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={duplicar}
            >
              Duplicar
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={tipologias.length < 2}
              onClick={eliminar}
            >
              Eliminar tipología
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <b>Características</b>
          <div className={grid3}>
            <Field>
              <Label htmlFor="cp-t-nombre">Nombre de la tipología</Label>
              <Input
                id="cp-t-nombre"
                value={tip.nombre}
                onChange={(e) => actualizar({ nombre: e.target.value })}
              />
            </Field>
            <Field>
              <Label htmlFor="cp-t-ap">Área privada (m²)</Label>
              <Input
                id="cp-t-ap"
                inputMode="numeric"
                value={tip.areaP}
                onChange={(e) =>
                  actualizar({ areaP: e.target.value.replace(/\D/g, "") })
                }
              />
            </Field>
            <Field>
              <Label htmlFor="cp-t-ac">
                Área construida (m²)
                <Opcional />
              </Label>
              <Input
                id="cp-t-ac"
                inputMode="numeric"
                value={tip.areaC}
                onChange={(e) =>
                  actualizar({ areaC: e.target.value.replace(/\D/g, "") })
                }
              />
            </Field>
            <Field>
              <Label id="cp-t-hab">Habitaciones</Label>
              <Contador
                id="cp-t-hab"
                label="Habitaciones"
                value={tip.hab}
                onChange={(n) => actualizar({ hab: n })}
              />
            </Field>
            <Field>
              <Label id="cp-t-banos">Baños</Label>
              <Contador
                id="cp-t-banos"
                label="Baños"
                value={tip.banos}
                onChange={(n) => actualizar({ banos: n })}
              />
            </Field>
            <Field>
              <Label id="cp-t-parq">Parqueaderos</Label>
              <Contador
                id="cp-t-parq"
                label="Parqueaderos"
                value={tip.parq}
                onChange={(n) => actualizar({ parq: n })}
              />
            </Field>
            <Field>
              <Label htmlFor="cp-t-balcon">Balcón o terraza</Label>
              <Select
                id="cp-t-balcon"
                value={tip.balcon}
                onChange={(e) => actualizar({ balcon: e.target.value })}
              >
                {["Sin balcón", "Balcón", "Terraza"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
            <Field>
              <Label>Depósito</Label>
              <Segmentado
                label="Depósito"
                value={tip.deposito}
                onChange={(v) => actualizar({ deposito: v })}
                options={["Sí", "No"] as const}
              />
            </Field>
            <Field>
              <Label>Alcoba de servicio</Label>
              <Segmentado
                label="Alcoba de servicio"
                value={tip.servicio}
                onChange={(v) => actualizar({ servicio: v })}
                options={["Sí", "No"] as const}
              />
            </Field>
            <Field>
              <Label htmlFor="cp-t-admin">Administración mensual</Label>
              <MoneyInput
                id="cp-t-admin"
                value={tip.admin}
                onChange={(n) => actualizar({ admin: n })}
              />
              <Ayuda>Si no aplica, déjalo en 0.</Ayuda>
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
              <span className="text-muted-foreground">
                PDF o imagen del plano de esta tipología.
              </span>
            </div>
            <label
              className={cn(
                buttonVariants({ variant: "outline" }),
                "cursor-pointer"
              )}
            >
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
          <div className="flex flex-col gap-1">
            <b>Dónde está y cuánto cuesta</b>
            <Ayuda>
              Si esta tipología cuesta distinto en otros pisos, agrega una fila
              por cada grupo de pisos. Los números de apartamento son los del
              piso, por ejemplo 01 y 02: en el piso 8 serían el 801 y el 802.
            </Ayuda>
          </div>
          <ul className="flex flex-col gap-3">
            {tip.filas.map((f, k) => {
              const bien = filaValida(f, torres, pisos)
              return (
                <li
                  key={f.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <b>
                      Grupo {k + 1}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {bien
                          ? `${textoTorre(f)} · ${textoPisos(f)} · ${cuenta(f, torres)} inmuebles`
                          : "Completa los datos"}
                      </span>
                    </b>
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      disabled={tip.filas.length < 2}
                      aria-label={`Quitar el grupo ${k + 1}`}
                      onClick={() => quitarFila(f.id)}
                    >
                      <Trash2 aria-hidden />
                      Quitar
                    </Button>
                  </div>
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-4">
                    <Field>
                      <Label htmlFor={`cp-f-torre-${f.id}`}>Torre</Label>
                      <Select
                        id={`cp-f-torre-${f.id}`}
                        value={f.torre}
                        onChange={(e) =>
                          actualizarFila(f.id, {
                            torre: Number(e.target.value),
                          })
                        }
                      >
                        <option value={0}>Todas</option>
                        {Array.from({ length: torres }, (_, i) => (
                          <option key={i} value={i + 1}>
                            Torre {i + 1}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field>
                      <Label htmlFor={`cp-f-desde-${f.id}`}>
                        Desde el piso
                      </Label>
                      <Select
                        id={`cp-f-desde-${f.id}`}
                        value={f.desde}
                        onChange={(e) => {
                          const d = Number(e.target.value)
                          actualizarFila(f.id, {
                            desde: d,
                            hasta: Math.max(f.hasta, d),
                          })
                        }}
                      >
                        {Array.from({ length: pisos }, (_, i) => (
                          <option key={i} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field>
                      <Label htmlFor={`cp-f-hasta-${f.id}`}>
                        Hasta el piso
                      </Label>
                      <Select
                        id={`cp-f-hasta-${f.id}`}
                        value={f.hasta}
                        onChange={(e) =>
                          actualizarFila(f.id, {
                            hasta: Number(e.target.value),
                          })
                        }
                      >
                        {Array.from({ length: pisos }, (_, i) => i + 1)
                          .filter((n) => n >= f.desde)
                          .map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                      </Select>
                    </Field>
                    <Field>
                      <Label htmlFor={`cp-f-aptos-${f.id}`}>
                        Apartamentos en el piso
                      </Label>
                      <Input
                        id={`cp-f-aptos-${f.id}`}
                        value={f.aptos}
                        placeholder="01, 02"
                        onChange={(e) =>
                          actualizarFila(f.id, { aptos: e.target.value })
                        }
                      />
                    </Field>
                    <Field>
                      <Label htmlFor={`cp-f-precio-${f.id}`}>
                        Precio de cada uno
                      </Label>
                      <MoneyInput
                        id={`cp-f-precio-${f.id}`}
                        value={f.precio}
                        onChange={(n) => actualizarFila(f.id, { precio: n })}
                      />
                    </Field>
                  </div>
                </li>
              )
            })}
          </ul>
          <div>
            <Button variant="outline" type="button" onClick={agregarFila}>
              <Plus aria-hidden />
              Agregar otro grupo de pisos
            </Button>
          </div>
        </div>
      </section>

      <section
        aria-label="Inmuebles del proyecto"
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl">Inmuebles del proyecto ({total})</h3>
            <Ayuda>
              Así quedan identificados. Revisa que cada apartamento aparezca una
              sola vez.
            </Ayuda>
          </div>
          <Button
            variant="outline"
            size="sm"
            type="button"
            aria-expanded={verUnidades}
            onClick={() => setVerUnidades((v) => !v)}
          >
            {verUnidades ? "Ocultar lista" : "Ver lista"}
          </Button>
        </div>
        {repetido && (
          <p role="alert" className="font-semibold text-destructive">
            Torre {repetido.torre}, apartamento {repetido.apto}: está en más de
            una tipología.
          </p>
        )}
        {verUnidades && (
          <div className="max-h-80 overflow-auto rounded-xl border border-border">
            <table className="w-full min-w-[460px] text-left">
              <thead className="sticky top-0 bg-muted text-muted-foreground">
                <tr>
                  {["Torre", "Piso", "Apartamento", "Tipología", "Precio"].map(
                    (h) => (
                      <th key={h} scope="col" className="px-3 py-2 font-medium">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {unidades.map((u) => (
                  <tr
                    key={`${u.torre}-${u.apto}-${u.tipologia}`}
                    className="border-t border-border"
                  >
                    <td className="px-3 py-1.5">{u.torre}</td>
                    <td className="px-3 py-1.5">{u.piso}</td>
                    <td className="px-3 py-1.5 font-semibold">{u.apto}</td>
                    <td className="px-3 py-1.5">{u.tipologia}</td>
                    <td className="px-3 py-1.5">{formatCOP(u.precio)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section
        aria-label="Información financiera"
        className="flex flex-col gap-4"
      >
        <b className="text-lg">Información financiera</b>
        <div className={grid2}>
          <Field>
            <Label htmlFor="cp-sep">Valor de la separación</Label>
            <MoneyInput
              id="cp-sep"
              value={separacion}
              onChange={setSeparacion}
            />
            <Ayuda>Aplica a todas las tipologías.</Ayuda>
          </Field>
          <Field>
            <Label htmlFor="cp-ci">Cuota inicial</Label>
            <Select
              id="cp-ci"
              value={cuotaInicial}
              onChange={(e) => setCuotaInicial(e.target.value)}
            >
              {["20 % del valor", "30 % del valor", "40 % del valor"].map(
                (o) => (
                  <option key={o}>{o}</option>
                )
              )}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="cp-co">Cuotas durante la obra</Label>
            <Select
              id="cp-co"
              value={cuotasObra}
              onChange={(e) => setCuotasObra(e.target.value)}
            >
              {[
                "12 cuotas mensuales",
                "24 cuotas mensuales",
                "36 cuotas mensuales",
              ].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="cp-fid">Entidad fiduciaria</Label>
            <Input
              id="cp-fid"
              value={fiduciaria}
              onChange={(e) => setFiduciaria(e.target.value)}
            />
          </Field>
          <Field>
            <Label htmlFor="cp-notariales">
              Gastos notariales (escrituración y papeleo), {pct(NOTARIALES / 2)}{" "}
              %
            </Label>
            <output
              id="cp-notariales"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {precioDesde
                ? formatCOP(Math.round(precioDesde * (NOTARIALES / 2)))
                : "—"}
            </output>
            <Ayuda>
              Es la mitad del {pct(NOTARIALES)} % total. La otra mitad la paga
              el comprador. Se calcula con el precio más bajo; en cada inmueble
              depende de su precio.
            </Ayuda>
          </Field>
          <Field>
            <Label htmlFor="cp-retencion">
              Retención en la fuente, {pct(RETENCION)} %
            </Label>
            <output
              id="cp-retencion"
              className="flex min-h-10 w-full items-center rounded-lg bg-muted px-3 text-base font-medium"
            >
              {precioDesde
                ? formatCOP(Math.round(precioDesde * RETENCION))
                : "—"}
            </output>
            <Ayuda>
              La paga el vendedor y es un anticipo de su impuesto de renta. Se
              calcula con el precio más bajo.
            </Ayuda>
          </Field>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-x-4 gap-y-3.5">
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
      <Note title="Tú defines las condiciones">
        Los precios y beneficios se publican como los escribes. La comisión
        queda en el contrato que firmas.
      </Note>
    </div>,

    /* 3 · Contacto y representante */
    <div key="2" className="flex flex-col gap-[22px]">
      {titulo(
        "Contacto y representante",
        "Con estos datos te avisamos y te enviamos el contrato."
      )}

      <div className="flex flex-col gap-4">
        <b className="text-lg">Tus datos de contacto</b>
        <div className={grid2}>
          <Field>
            <Label htmlFor="cp-nc">Nombre</Label>
            <Input
              id="cp-nc"
              value={nombreC}
              onChange={(e) => setNombreC(e.target.value)}
            />
          </Field>
          <Field>
            <Label htmlFor="cp-ac2">Apellido</Label>
            <Input
              id="cp-ac2"
              value={apellidoC}
              onChange={(e) => setApellidoC(e.target.value)}
            />
          </Field>
          <Field>
            <Label htmlFor="cp-ec">Correo electrónico</Label>
            <Input
              id="cp-ec"
              type="email"
              value={correoC}
              onChange={(e) => setCorreoC(e.target.value)}
            />
            <Ayuda>
              Es el de tu cuenta. Ahí te llegan el contrato y los avisos.
            </Ayuda>
          </Field>
          <Field>
            <Label htmlFor="cp-tc">Teléfono</Label>
            <Input
              id="cp-tc"
              type="tel"
              inputMode="tel"
              value={telC}
              onChange={(e) => setTelC(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <b className="text-lg">Representante legal</b>
        <b>¿Eres el representante legal de la constructora?</b>
        <Segmentado
          label="¿Eres el representante legal de la constructora?"
          value={propio}
          onChange={setPropio}
          options={["Sí", "No"] as const}
        />
        {!aPropio && (
          <>
            <Note title="Necesitamos los datos del representante y un poder">
              Como no eres el representante legal, pídele un poder firmado que
              te autorice a vender el proyecto. Lo subes en el paso de
              documentos.
            </Note>
            <div className={grid2}>
              <Field>
                <Label htmlFor="cp-np">Nombre del representante</Label>
                <Input
                  id="cp-np"
                  value={nombreP}
                  onChange={(e) => setNombreP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="cp-ap2">Apellido del representante</Label>
                <Input
                  id="cp-ap2"
                  value={apellidoP}
                  onChange={(e) => setApellidoP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="cp-td">Tipo de documento</Label>
                <Select
                  id="cp-td"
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
                <Label htmlFor="cp-dp">Número de documento</Label>
                <Input
                  id="cp-dp"
                  inputMode="numeric"
                  value={docP}
                  onChange={(e) => setDocP(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <Field>
                <Label htmlFor="cp-tp">Teléfono del representante</Label>
                <Input
                  id="cp-tp"
                  type="tel"
                  inputMode="tel"
                  value={telP}
                  onChange={(e) => setTelP(e.target.value)}
                />
              </Field>
              <Field>
                <Label htmlFor="cp-ep">Correo del representante</Label>
                <Input
                  id="cp-ep"
                  type="email"
                  value={correoP}
                  onChange={(e) => setCorreoP(e.target.value)}
                />
              </Field>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        <Label htmlFor="cp-obs2">
          Observaciones
          <Opcional />
        </Label>
        <textarea
          id="cp-obs2"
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

    /* 4 · Documentos y fotos */
    <div key="3" className="flex flex-col gap-[22px]">
      {titulo(
        "Documentos y fotografías",
        "Los validamos de forma automática para comprobar que el proyecto puede venderse; no se publican. Las fotografías son opcionales."
      )}
      <div className="flex flex-col gap-1">
        <b className="text-lg">Del proyecto</b>
        {docsProyecto.map(([t, d]) => (
          <Fragment key={t}>{fila(t, d)}</Fragment>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <b className="text-lg">De la constructora</b>
        {docsConstructora.map(([t, d]) => (
          <Fragment key={t}>{fila(t, d)}</Fragment>
        ))}
        {!aPropio &&
          fila(
            "Poder firmado por el representante legal",
            "Obligatorio · PDF o foto",
            PODER
          )}
      </div>
      <Note title="¿No tienes algún documento?">
        Guarda el borrador y sigue cuando lo tengas. Un asesor puede ayudarte a
        conseguirlo.
      </Note>

      <div className="flex flex-col gap-4">
        <b className="text-lg">
          Fotografías
          <Opcional />
        </b>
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
          <span className="text-muted-foreground">
            Fachada, zonas comunes y renders. JPG o PNG, hasta 10 MB cada una.
          </span>
          <label
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer"
            )}
          >
            Elegir imágenes
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              onChange={(e) => {
                setFotos((l) => [
                  ...l,
                  ...Array.from(e.target.files ?? []).map((f) => f.name),
                ])
                e.target.value = ""
              }}
            />
          </label>
        </div>
        <p aria-live="polite" className="text-muted-foreground">
          {fotos.length === 0
            ? "Puedes enviar sin fotos y subirlas después. La primera que subas es la portada."
            : `${fotos.length} ${fotos.length === 1 ? "imagen" : "imágenes"}. La primera es la portada.`}
        </p>
      </div>
    </div>,

    /* 5 · Resumen */
    <div key="4" className="flex flex-col gap-[22px]">
      {titulo(
        "Revisa y envía",
        "Mira que todo esté bien. Al enviar, lo validamos de forma automática; con tu firma del contrato queda publicado."
      )}
      <Resumen titulo="Proyecto" paso={0} ir={ir}>
        <Datos items={datosProyecto} />
      </Resumen>
      <Resumen
        titulo={`Tipologías y precios (${tipologias.length})`}
        paso={1}
        ir={ir}
      >
        <div className="flex flex-col gap-4">
          {tipologias.map((t) => (
            <div key={t.id} className="flex flex-col gap-1.5">
              <b>
                {t.nombre}{" "}
                <span className="font-normal text-muted-foreground">
                  · {t.areaP || "—"} m² · {t.hab} hab. · {t.banos} baños ·{" "}
                  {t.plano ? "con plano" : "sin plano"}
                </span>
              </b>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] text-left">
                  <tbody>
                    {t.filas.map((f) => (
                      <tr key={f.id} className="border-t border-border">
                        <td className="py-1.5 pr-3">{textoTorre(f)}</td>
                        <td className="py-1.5 pr-3">{textoPisos(f)}</td>
                        <td className="py-1.5 pr-3">
                          Aptos. {listaAptos(f.aptos).join(", ") || "—"}
                        </td>
                        <td className="py-1.5 pr-3">
                          {cuenta(f, torres)} inmuebles
                        </td>
                        <td className="py-1.5 font-semibold">
                          {f.precio ? formatCOP(f.precio) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <p className="font-semibold">Total: {total} inmuebles</p>
        </div>
      </Resumen>
      <Resumen titulo="Información financiera" paso={1} ir={ir}>
        <Datos items={datosPrecio} />
      </Resumen>
      <Resumen titulo="Contacto y representante" paso={2} ir={ir}>
        <Datos items={datosContacto} />
      </Resumen>
      <Resumen titulo="Documentos y fotografías" paso={3} ir={ir}>
        <Datos items={datosDocs} />
      </Resumen>
      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox checked={declaro} onCheckedChange={(c) => setDeclaro(!!c)} />
        <span>
          {aPropio
            ? "Declaro que represento a la constructora y que la información es verdadera."
            : "Declaro que cuento con poder del representante legal de la constructora para ofertar este proyecto y que la información es verdadera."}
        </span>
      </label>
    </div>,
  ]

  return (
    <>
      {editar && (
        <div>
          <BackLink href="/plataforma/vender">Regresar</BackLink>
        </div>
      )}
      <PageHead
        title={editar ? "Editar proyecto" : "Nuevo proyecto"}
        subtitle={`Paso ${paso + 1} de ${pasos.length} · se guarda automáticamente`}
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
                    Validamos tu proyecto <b>al instante</b>, firmas el contrato
                    de corretaje y queda publicado. No hay que esperar a nadie.
                  </>
                )}
              </span>
            </div>
          ) : (
            <Note title="Todo es automático">
              {editar
                ? "Actualizas tu publicación y envías los cambios. Se validan al instante."
                : "Creas tu proyecto, lo envías y firmas el contrato. Se publica sin esperar a nadie."}
            </Note>
          )}

          {paso === 0 && (
            <Card className="gap-3">
              <div className="flex items-center gap-4">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-xl">
                  <Photo tone={1} label={nombre} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[19px]">{nombre || "Tu proyecto"}</h3>
                  <span className="text-muted-foreground">
                    {ciudad} · Proyecto
                  </span>
                </div>
              </div>
              <div>
                <Badge variant="secondary">Borrador</Badge>
              </div>
            </Card>
          )}

          {paso === 1 && (
            <Card>
              <h3 className="text-[19px]">Resumen del proyecto</h3>
              <ul className="flex flex-col">
                {[
                  ["Tipologías", String(tipologias.length)],
                  ["Inmuebles en total", String(total)],
                  ["Torres y pisos", `${torres} × ${pisos}`],
                  [
                    "Áreas",
                    areas.length
                      ? `${Math.min(...areas)} a ${Math.max(...areas)} m²`
                      : "—",
                  ],
                  [
                    "Precios",
                    precioDesde
                      ? precioDesde === precioHasta
                        ? corto(precioDesde)
                        : `${corto(precioDesde)} a ${corto(precioHasta)}`
                      : "—",
                  ],
                  ["Planos", `${conPlano} de ${tipologias.length}`],
                ].map(([k, v]) => (
                  <li
                    key={k}
                    className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                  >
                    <span className="text-muted-foreground">{k}</span>
                    <b>{v}</b>
                  </li>
                ))}
              </ul>
              <span className="text-muted-foreground">
                El “precio desde” del proyecto es el más bajo de todos los
                grupos de pisos.
              </span>
            </Card>
          )}

          {paso === 3 && (
            <Card>
              <h3 className="text-[19px]">Para buenas imágenes</h3>
              <ul className="flex flex-col">
                {[
                  "Renders y fotos de buena calidad",
                  "Fachada, zonas comunes y entorno",
                  "Horizontales, sin marcas de agua",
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
