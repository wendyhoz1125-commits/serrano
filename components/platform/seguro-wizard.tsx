"use client"

import Link from "@/components/site/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import {
  anioActual,
  AvisoErrores,
  Campo,
  ErroresDeCampos,
  FechaNacimiento,
  Field,
  Input,
  MoneyInput,
  pedir,
  PhoneInput,
  Select,
  useMarcas,
  type ErroresCampos,
} from "@/components/platform/campos"
import {
  Ayuda,
  Datos as Lista,
  g2,
  g3,
  Opciones,
  Resumen,
  Seccion,
  Segmentado,
} from "@/components/platform/formulario"
import {
  BackLink,
  Note,
  PageHead,
  ResultCard,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Pasos } from "@/components/platform/pasos"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formatCOP } from "@/lib/format"
import { guardarSeguro, numeroSeguro } from "@/lib/seguros"
import { useNombre } from "@/lib/session"

const pasos = [
  "Seguro",
  "Tus datos",
  "Tu inmueble",
  "Valor",
  "Protección",
  "Contenidos",
  "Contacto",
]
const titulos = [
  [
    "¿Qué seguro quieres cotizar?",
    "Elige uno. Las preguntas que siguen son las mismas para los tres.",
  ],
  [
    "Tus datos como tomador",
    "Los traemos de tu perfil. Revisa que estén bien.",
  ],
  [
    "¿Qué inmueble quieres asegurar?",
    "Elige uno de tus inmuebles y llenamos los datos por ti, o escríbelo.",
  ],
  [
    "Valor y situación del inmueble",
    "Con esto la aseguradora calcula cuánto cuesta tu seguro.",
  ],
  [
    "¿Qué quieres proteger?",
    "Elige una opción. Puedes cambiarla hasta enviar la solicitud.",
  ],
  [
    "Lo que hay dentro de tu inmueble",
    "Escribe un valor aproximado. Deja en blanco lo que no quieras asegurar.",
  ],
  [
    "¿Cómo te contactamos?",
    "Un asesor te llama para entregarte las opciones de seguro.",
  ],
]
const horarios = {
  manana: "En la mañana",
  tarde: "En la tarde",
  cualquiera: "Cualquier horario",
}

type Seguro = "hogar" | "vida" | "incendio"
const seguros: Record<Seguro, string> = {
  hogar: "Seguro de hogar",
  vida: "Vida deudor",
  incendio: "Incendio y terremoto",
}

type SiNo = "si" | "no"
type Proteccion = "inmueble" | "contenidos" | "ambos"
const protecciones: Record<Proteccion, string> = {
  inmueble: "Solo el inmueble",
  contenidos: "Solo lo que hay dentro",
  ambos: "El inmueble y lo de dentro",
}

const departamentos = [
  "Santander",
  "Antioquia",
  "Atlántico",
  "Bogotá D. C.",
  "Boyacá",
  "Cundinamarca",
  "Norte de Santander",
  "Valle del Cauca",
  "Otro",
]
const actividades = [
  "Empleado",
  "Independiente",
  "Pensionado",
  "Hogar",
  "Estudiante",
  "Otra",
]
const objetos = ["Joyas", "Relojes", "Obras de arte", "Colecciones", "Otros"]
const contenidos = [
  ["electro", "Electrodomésticos y equipos"],
  ["muebles", "Muebles"],
  ["mejoras", "Mejoras locativas"],
  ["camaras", "Cámaras y sistemas de seguridad"],
  ["computo", "Equipos de cómputo"],
  ["personales", "Artículos personales"],
] as const
type Contenido = (typeof contenidos)[number][0]

/* Datos de ejemplo de la demostración: el formulario llega lleno para revisarlo sin escribir. */
const inmueblePropio = {
  tipo: "Casa" as const,
  direccion: "Carrera 33 #45-20",
  departamento: "Santander",
  ciudad: "Bucaramanga",
  estrato: "5",
  area: "180",
  anioConst: "2008",
  pisos: "2",
}

const otroInmueble = {
  tipo: "Apartamento" as const,
  direccion: "Calle 52 #31-70, apto 804",
  departamento: "Santander",
  ciudad: "Floridablanca",
  estrato: "4",
  area: "96",
  anioConst: "2016",
  pisosTorre: "18",
  pisoInmueble: "8",
}

type Datos = {
  seguro: Seguro
  nombre: string
  tipoDoc: string
  doc: string
  dia: string
  mes: string
  anio: string
  correo: string
  ind: string
  celular: string
  actividad: string
  origen: "propio" | "otro"
  tipo: "Casa" | "Apartamento" | "Otro"
  direccion: string
  departamento: string
  ciudad: string
  estrato: string
  area: string
  anioConst: string
  pisos: string
  pisosTorre: string
  pisoInmueble: string
  valor: number
  reconstruccion: number
  hipoteca: SiNo
  poliza: SiNo
  conjunto: SiNo
  vigilancia: SiNo
  observaciones: string
  proteccion: Proteccion
  montos: Record<Contenido, number>
  tieneObjetos: SiNo
  tiposObjeto: string[]
  valorObjetos: number
  descObjetos: string
  contacto: string
  indContacto: string
  celContacto: string
  horario: "manana" | "tarde" | "cualquiera"
}

const soloDigitos = (s: string) => s.replace(/\D/g, "")

function inicial(seguro: Seguro, nombre: string): Datos {
  return {
    seguro,
    nombre,
    tipoDoc: "Cédula de ciudadanía",
    doc: "1098765432",
    dia: "14",
    mes: "Marzo",
    anio: "1989",
    correo: "camila.rodriguez@correo.com",
    ind: "+57",
    celular: "300 123 4567",
    actividad: "Empleado",
    origen: "propio",
    ...inmueblePropio,
    pisosTorre: "18",
    pisoInmueble: "8",
    valor: 350_000_000,
    reconstruccion: 280_000_000,
    hipoteca: "no",
    poliza: "no",
    conjunto: "si",
    vigilancia: "si",
    observaciones: "Se cambió el techo en 2023.",
    proteccion: "ambos",
    montos: {
      electro: 18_000_000,
      muebles: 25_000_000,
      mejoras: 12_000_000,
      camaras: 3_000_000,
      computo: 9_000_000,
      personales: 6_000_000,
    },
    tieneObjetos: "si",
    tiposObjeto: ["Joyas", "Relojes"],
    valorObjetos: 15_000_000,
    descObjetos: "Anillo en oro y un reloj automático",
    contacto: nombre,
    indContacto: "+57",
    celContacto: "300 123 4567",
    horario: "cualquiera",
  }
}

/** Lo que falta en el paso: la clave es el id del campo. */
function errores(d: Datos, paso: number, acepta: boolean): ErroresCampos {
  const e: ErroresCampos = {}
  if (paso === 1) {
    if (!d.nombre.trim())
      e["sg-nombre"] = pedir("", "Escribe tus nombres y apellidos.")
    if (!d.dia || !d.mes || !d.anio)
      e["sg-nacimiento"] = pedir("", "Elige día, mes y año.")
    const n = soloDigitos(d.doc)
    if (n.length < 5 || n.length > 12)
      e["sg-doc"] = pedir(d.doc, "Escribe un número de 5 a 12 dígitos.")
    if (!d.actividad)
      e["sg-actividad"] = pedir("", "Elige tu actividad económica.")
    if (soloDigitos(d.celular).length !== 10)
      e["sg-celular"] = pedir(d.celular, "Escribe un celular de 10 dígitos.")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo))
      e["sg-correo"] = pedir(d.correo, "Escribe un correo válido.")
  }
  if (paso === 2) {
    if (!d.direccion.trim())
      e["sg-direccion"] = pedir("", "Escribe la dirección del inmueble.")
    if (!d.ciudad.trim())
      e["sg-ciudad"] = pedir("", "Escribe la ciudad o el municipio.")
    if (!d.estrato) e["sg-estrato"] = pedir("", "Elige el estrato.")
    if (!Number(d.area)) e["sg-area"] = pedir(d.area, "Escribe el área en m².")
    const a = Number(d.anioConst)
    if (!a || a < 1800 || a > anioActual)
      e["sg-anio"] = pedir(d.anioConst, "Escribe un año válido.")
  }
  if (paso === 3 && d.valor <= 0)
    e["sg-valor"] = pedir("", "Escribe el valor que quieres asegurar.")
  if (paso === 5) {
    const total = Object.values(d.montos).reduce((s, n) => s + n, 0)
    if (total <= 0 && d.tieneObjetos === "no")
      e["sg-montos"] =
        "Escribe el valor de al menos una cosa que quieras asegurar."
    if (d.tieneObjetos === "si") {
      if (d.tiposObjeto.length === 0)
        e["sg-objetos"] = "Elige al menos un tipo de objeto."
      if (d.valorObjetos <= 0)
        e["sg-valor-objetos"] = pedir("", "Escribe el valor aproximado.")
    }
  }
  if (paso === 6) {
    if (!d.contacto.trim())
      e["sg-contacto"] = pedir("", "Escribe a quién llamamos.")
    if (soloDigitos(d.celContacto).length !== 10)
      e["sg-cel-contacto"] = pedir(
        d.celContacto,
        "Escribe un celular de 10 dígitos."
      )
    if (!acepta)
      e["sg-acepta"] =
        "Debes autorizar el tratamiento de datos para enviar la solicitud."
  }
  return e
}

/** Pregunta de sí o no en una sola línea. */
function SiNoLinea({
  label,
  value,
  onChange,
}: {
  label: string
  value: SiNo
  onChange: (v: SiNo) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm leading-snug font-medium">{label}</span>
      <span className="shrink-0">
        <Segmentado
          label={label}
          value={value === "si" ? "Sí" : "No"}
          onChange={(l) => onChange(l === "Sí" ? "si" : "no")}
          options={["Sí", "No"]}
        />
      </span>
    </div>
  )
}

/** Cotizar un seguro: seguro → tus datos → tu inmueble → valor → protección → contenidos → contacto → enviada. */
function Wizard() {
  const params = useSearchParams()
  const sesion = useNombre()
  const nombreSesion = sesion
    ? sesion.charAt(0).toUpperCase() + sesion.slice(1)
    : "Camila Andrea Rodríguez Pardo"
  const q = params.get("seguro")
  const seguroInicial: Seguro = q === "vida" || q === "incendio" ? q : "hogar"

  const [paso, setPaso] = useState(0)
  const [d, setD] = useState<Datos>(() => inicial(seguroInicial, nombreSesion))
  const [acepta, setAcepta] = useState(false)
  const [enviada, setEnviada] = useState<string | null>(null)
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) =>
    setD((x) => ({ ...x, [k]: v }))

  const conContenidos = d.proteccion !== "inmueble"
  const pendientes = errores(d, paso, acepta)
  const { errores: err, marcar, limpiar } = useMarcas(pendientes)

  function ir(p: number) {
    setPaso(p)
    limpiar()
    window.scrollTo({ top: 0 })
  }
  function siguiente() {
    if (Object.keys(pendientes).length) return marcar()
    ir(paso === 4 && !conContenidos ? 6 : paso + 1)
  }
  function atras() {
    ir(paso === 6 && !conContenidos ? 4 : paso - 1)
  }
  function elegirOrigen(origen: Datos["origen"]) {
    setD((x) => ({
      ...x,
      origen,
      ...(origen === "propio" ? inmueblePropio : otroInmueble),
    }))
  }
  function enviar() {
    if (Object.keys(pendientes).length) return marcar()
    const id = numeroSeguro()
    guardarSeguro({
      id,
      titulo: seguros[d.seguro],
      inmueble: `${d.tipo} · ${d.direccion}, ${d.ciudad}`,
      valor: d.valor,
      proteccion: protecciones[d.proteccion],
      estado: "cotizacion",
      enviada: "hoy",
      horario: horarios[d.horario],
      nueva: true,
    })
    setEnviada(id)
    window.scrollTo({ top: 0 })
  }

  const totalContenidos = Object.values(d.montos).reduce((s, n) => s + n, 0)
  const totalObjetos = d.tieneObjetos === "si" ? d.valorObjetos : 0

  if (enviada) {
    return (
      <>
        <PageHead
          title="Solicitud enviada"
          subtitle="Ya la estamos revisando."
        />
        <Pasos
          label="Pasos de la solicitud"
          pasos={pasos}
          paso={pasos.length}
        />
        <ResultCard
          title="Recibimos tu solicitud"
          chip={`Solicitud ${enviada}`}
          actions={
            <>
              <Link href="/plataforma/proteccion" className={buttonVariants()}>
                Ver mis seguros
              </Link>
              <Link
                href="/plataforma"
                className={buttonVariants({ variant: "outline" })}
              >
                Volver al inicio
              </Link>
            </>
          }
        >
          Un asesor de Serrano compara opciones de varias aseguradoras y te
          llama en máximo 2 días hábiles.
        </ResultCard>
        <Card className="gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg">Qué sigue</h3>
            <Badge variant="info">Cotizando</Badge>
          </div>
          <Rows
            items={[
              ["Seguro", seguros[d.seguro]],
              [
                "Te llamamos",
                `${d.indContacto} ${d.celContacto} · ${horarios[d.horario].toLowerCase()}`,
              ],
            ]}
          />
          <Timeline
            items={[
              { state: "done", title: "Solicitud enviada", text: "Hoy" },
              {
                state: "now",
                title: "Revisión de tus datos",
                text: "Un asesor de Serrano la revisa",
              },
              {
                state: "todo",
                title: "Cotizaciones de las aseguradoras",
                text: "Te las presentamos por teléfono y aquí",
              },
              {
                state: "todo",
                title: "Eliges y contratas en línea",
                text: "Pagas y descargas tu póliza desde tu cuenta",
              },
            ]}
          />
        </Card>
      </>
    )
  }

  const pie = (
    <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
      {paso === 0 ? (
        <Link
          href="/plataforma/proteccion"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancelar
        </Link>
      ) : (
        <Button variant="ghost" onClick={atras}>
          ← Atrás
        </Button>
      )}
      {paso < 6 ? (
        <div className="flex gap-3 max-sm:flex-col-reverse">
          <Link
            href="/plataforma"
            className={buttonVariants({ variant: "outline" })}
          >
            Guardar y seguir después
          </Link>
          <Button onClick={siguiente}>Continuar</Button>
        </div>
      ) : (
        <Button onClick={enviar}>Enviar solicitud</Button>
      )}
    </div>
  )

  return (
    <>
      <PageHead
        title="Cotizar un seguro"
        subtitle={`Paso ${paso + 1} de 7 · se guarda automáticamente`}
        actions={<BackLink href="/plataforma/proteccion">Mis seguros</BackLink>}
      />
      <Pasos label="Pasos de la solicitud" pasos={pasos} paso={paso} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card key={paso} className="step-in min-w-0 gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl leading-tight">{titulos[paso][0]}</h2>
            <p className="text-muted-foreground">{titulos[paso][1]}</p>
          </div>

          <ErroresDeCampos value={err}>
            {paso === 0 && (
              <>
                <Opciones
                  label="Tipo de seguro"
                  value={d.seguro}
                  onChange={(v) => set("seguro", v)}
                  options={[
                    {
                      value: "hogar",
                      title: seguros.hogar,
                      text: "Tu casa o apartamento y lo que hay dentro.",
                    },
                    {
                      value: "vida",
                      title: seguros.vida,
                      text: "Protege a tu familia de la deuda de tu crédito.",
                    },
                    {
                      value: "incendio",
                      title: seguros.incendio,
                      text: "La estructura del inmueble. Se pide con el crédito.",
                    },
                  ]}
                />
                <Ayuda>
                  ¿No sabes cuál elegir?{" "}
                  <a
                    href="/proteccion/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    Mira qué cubre cada uno
                  </a>
                  .
                </Ayuda>
              </>
            )}

            {paso === 1 && (
              <>
                <Seccion titulo="Datos personales">
                  <div className={g2}>
                    <Campo id="sg-nombre" label="Nombres y apellidos">
                      <Input
                        id="sg-nombre"
                        value={d.nombre}
                        onChange={(e) => set("nombre", e.target.value)}
                      />
                    </Campo>
                    <FechaNacimiento
                      id="sg-nacimiento"
                      value={d}
                      onChange={(f) => setD((x) => ({ ...x, ...f }))}
                    />
                  </div>
                  <div className={g3}>
                    <Campo id="sg-tipo-doc" label="Tipo de documento">
                      <Select
                        id="sg-tipo-doc"
                        value={d.tipoDoc}
                        onChange={(e) => set("tipoDoc", e.target.value)}
                      >
                        <option>Cédula de ciudadanía</option>
                        <option>Cédula de extranjería</option>
                        <option>Pasaporte</option>
                      </Select>
                    </Campo>
                    <Campo id="sg-doc" label="Número de documento">
                      <Input
                        id="sg-doc"
                        inputMode="numeric"
                        value={d.doc}
                        onChange={(e) =>
                          set("doc", soloDigitos(e.target.value))
                        }
                      />
                    </Campo>
                    <Campo id="sg-actividad" label="Actividad económica">
                      <Select
                        id="sg-actividad"
                        value={d.actividad}
                        onChange={(e) => set("actividad", e.target.value)}
                      >
                        <option value="">Elige una opción</option>
                        {actividades.map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </Select>
                    </Campo>
                  </div>
                </Seccion>
                <Seccion titulo="Celular y correo">
                  <div className={g2}>
                    <Campo id="sg-celular" label="Celular">
                      <PhoneInput
                        id="sg-celular"
                        name="celular"
                        codigo={d.ind}
                        onCodigoChange={(c) => set("ind", c)}
                        value={d.celular}
                        onChange={(e) => set("celular", e.target.value)}
                      />
                    </Campo>
                    <Campo id="sg-correo" label="Correo electrónico">
                      <Input
                        id="sg-correo"
                        type="email"
                        value={d.correo}
                        onChange={(e) => set("correo", e.target.value)}
                      />
                    </Campo>
                  </div>
                </Seccion>
              </>
            )}

            {paso === 2 && (
              <>
                <Opciones
                  label="Inmueble a asegurar"
                  value={d.origen}
                  onChange={elegirOrigen}
                  options={[
                    {
                      value: "propio",
                      title: "Casa en Cabecera del Llano",
                      text: "De tus inmuebles · Bucaramanga",
                    },
                    {
                      value: "otro",
                      title: "Otro inmueble",
                      text: "Lo escribo yo",
                    },
                  ]}
                />
                <Seccion titulo="Ubicación">
                  <div className={g3}>
                    <Campo id="sg-direccion" label="Dirección exacta">
                      <Input
                        id="sg-direccion"
                        value={d.direccion}
                        placeholder="Por ejemplo, Carrera 33 #45-20"
                        onChange={(e) => set("direccion", e.target.value)}
                      />
                    </Campo>
                    <Campo id="sg-departamento" label="Departamento">
                      <Select
                        id="sg-departamento"
                        value={d.departamento}
                        onChange={(e) => set("departamento", e.target.value)}
                      >
                        {departamentos.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </Select>
                    </Campo>
                    <Campo id="sg-ciudad" label="Ciudad o municipio">
                      <Input
                        id="sg-ciudad"
                        value={d.ciudad}
                        onChange={(e) => set("ciudad", e.target.value)}
                      />
                    </Campo>
                  </div>
                </Seccion>
                <Seccion titulo="Características">
                  <Field>
                    <Label>Tipo de vivienda</Label>
                    <Segmentado
                      label="Tipo de vivienda"
                      value={d.tipo}
                      onChange={(v) => set("tipo", v)}
                      options={["Casa", "Apartamento", "Otro"]}
                    />
                  </Field>
                  <div className={g3}>
                    <Campo id="sg-estrato" label="Estrato">
                      <Select
                        id="sg-estrato"
                        value={d.estrato}
                        onChange={(e) => set("estrato", e.target.value)}
                      >
                        <option value="">Elige</option>
                        {["1", "2", "3", "4", "5", "6"].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </Select>
                    </Campo>
                    <Campo id="sg-area" label="Área aproximada (m²)">
                      <Input
                        id="sg-area"
                        inputMode="numeric"
                        value={d.area}
                        onChange={(e) =>
                          set("area", soloDigitos(e.target.value))
                        }
                      />
                    </Campo>
                    <Campo id="sg-anio" label="Año de construcción">
                      <Input
                        id="sg-anio"
                        inputMode="numeric"
                        maxLength={4}
                        value={d.anioConst}
                        onChange={(e) =>
                          set("anioConst", soloDigitos(e.target.value))
                        }
                      />
                    </Campo>
                    {d.tipo === "Casa" && (
                      <Campo id="sg-pisos" label="Pisos de la casa">
                        <Input
                          id="sg-pisos"
                          inputMode="numeric"
                          value={d.pisos}
                          onChange={(e) =>
                            set("pisos", soloDigitos(e.target.value))
                          }
                        />
                      </Campo>
                    )}
                    {d.tipo === "Apartamento" && (
                      <>
                        <Campo id="sg-torre" label="Pisos de la torre">
                          <Input
                            id="sg-torre"
                            inputMode="numeric"
                            value={d.pisosTorre}
                            onChange={(e) =>
                              set("pisosTorre", soloDigitos(e.target.value))
                            }
                          />
                        </Campo>
                        <Campo id="sg-piso" label="Piso del apartamento">
                          <Input
                            id="sg-piso"
                            inputMode="numeric"
                            value={d.pisoInmueble}
                            onChange={(e) =>
                              set("pisoInmueble", soloDigitos(e.target.value))
                            }
                          />
                        </Campo>
                      </>
                    )}
                  </div>
                </Seccion>
              </>
            )}

            {paso === 3 && (
              <>
                <Seccion titulo="Valor">
                  <div className={g2}>
                    <Campo id="sg-valor" label="Valor comercial a asegurar">
                      <MoneyInput
                        id="sg-valor"
                        value={d.valor}
                        onChange={(n) => set("valor", n)}
                      />
                    </Campo>
                    <Campo
                      id="sg-reconstruccion"
                      label="Valor de reconstrucción"
                      opcional
                      ayuda="Si no lo sabes, el asesor te ayuda."
                    >
                      <MoneyInput
                        id="sg-reconstruccion"
                        value={d.reconstruccion}
                        onChange={(n) => set("reconstruccion", n)}
                      />
                    </Campo>
                  </div>
                </Seccion>
                <Seccion titulo="Situación del inmueble">
                  <div className={g2}>
                    <SiNoLinea
                      label="¿Tiene crédito hipotecario?"
                      value={d.hipoteca}
                      onChange={(v) => set("hipoteca", v)}
                    />
                    <SiNoLinea
                      label="¿Ya tiene una póliza de hogar?"
                      value={d.poliza}
                      onChange={(v) => set("poliza", v)}
                    />
                    <SiNoLinea
                      label="¿Está en conjunto cerrado?"
                      value={d.conjunto}
                      onChange={(v) => set("conjunto", v)}
                    />
                    <SiNoLinea
                      label="¿Tiene vigilancia privada?"
                      value={d.vigilancia}
                      onChange={(v) => set("vigilancia", v)}
                    />
                  </div>
                  <Campo id="sg-observaciones" label="Observaciones" opcional>
                    <Textarea
                      id="sg-observaciones"
                      rows={2}
                      placeholder="Algo que el asesor deba saber del inmueble"
                      value={d.observaciones}
                      onChange={(e) => set("observaciones", e.target.value)}
                    />
                  </Campo>
                </Seccion>
              </>
            )}

            {paso === 4 && (
              <>
                <Opciones
                  label="Protección que deseas"
                  value={d.proteccion}
                  onChange={(v) => set("proteccion", v)}
                  options={[
                    {
                      value: "inmueble",
                      title: protecciones.inmueble,
                      text: "La construcción: paredes, techos y pisos.",
                    },
                    {
                      value: "contenidos",
                      title: protecciones.contenidos,
                      text: "Muebles, electrodomésticos y objetos.",
                    },
                    {
                      value: "ambos",
                      title: protecciones.ambos,
                      text: "Las dos cosas en una sola póliza.",
                    },
                  ]}
                />
                <p aria-live="polite">
                  <Ayuda>
                    {conContenidos
                      ? "En el siguiente paso nos cuentas cuánto vale lo que hay dentro."
                      : "Como solo proteges el inmueble, pasas directo a Contacto."}
                  </Ayuda>
                </p>
              </>
            )}

            {paso === 5 && (
              <>
                <Seccion titulo="Cosas del hogar">
                  <Field campo="sg-montos">
                    <div className={g3}>
                      {contenidos.map(([k, label]) => (
                        <Campo key={k} id={`sg-${k}`} label={label}>
                          <MoneyInput
                            id={`sg-${k}`}
                            value={d.montos[k]}
                            onChange={(n) =>
                              set("montos", { ...d.montos, [k]: n })
                            }
                          />
                        </Campo>
                      ))}
                    </div>
                  </Field>
                </Seccion>
                <Seccion titulo="Objetos de valor">
                  <SiNoLinea
                    label="¿Tienes joyas, relojes, arte o colecciones para asegurar aparte?"
                    value={d.tieneObjetos}
                    onChange={(v) => set("tieneObjetos", v)}
                  />
                  {d.tieneObjetos === "si" && (
                    <>
                      <Field campo="sg-objetos">
                        <div
                          role="group"
                          aria-label="Tipo de objetos"
                          className="flex flex-wrap gap-x-6 gap-y-2.5"
                        >
                          {objetos.map((o) => (
                            <label
                              key={o}
                              className="flex cursor-pointer items-center gap-2 text-sm"
                            >
                              <Checkbox
                                checked={d.tiposObjeto.includes(o)}
                                onCheckedChange={(v) =>
                                  set(
                                    "tiposObjeto",
                                    v === true
                                      ? [...d.tiposObjeto, o]
                                      : d.tiposObjeto.filter((x) => x !== o)
                                  )
                                }
                                aria-label={o}
                              />
                              {o}
                            </label>
                          ))}
                        </div>
                      </Field>
                      <div className={g2}>
                        <Campo
                          id="sg-valor-objetos"
                          label="Valor aproximado de los objetos"
                        >
                          <MoneyInput
                            id="sg-valor-objetos"
                            value={d.valorObjetos}
                            onChange={(n) => set("valorObjetos", n)}
                          />
                        </Campo>
                        <Campo id="sg-desc" label="Descripción" opcional>
                          <Input
                            id="sg-desc"
                            placeholder="Por ejemplo, anillo en oro"
                            value={d.descObjetos}
                            onChange={(e) => set("descObjetos", e.target.value)}
                          />
                        </Campo>
                      </div>
                    </>
                  )}
                </Seccion>
              </>
            )}

            {paso === 6 && (
              <>
                <Seccion titulo="Contacto">
                  <div className={g2}>
                    <Campo id="sg-contacto" label="Nombre para contacto">
                      <Input
                        id="sg-contacto"
                        value={d.contacto}
                        onChange={(e) => set("contacto", e.target.value)}
                      />
                    </Campo>
                    <Campo id="sg-cel-contacto" label="Celular de contacto">
                      <PhoneInput
                        id="sg-cel-contacto"
                        name="celContacto"
                        codigo={d.indContacto}
                        onCodigoChange={(c) => set("indContacto", c)}
                        value={d.celContacto}
                        onChange={(e) => set("celContacto", e.target.value)}
                      />
                    </Campo>
                  </div>
                  <Field>
                    <Label>¿A qué hora te llamamos?</Label>
                    <Segmentado
                      label="Horario preferido"
                      value={horarios[d.horario]}
                      onChange={(l) =>
                        set(
                          "horario",
                          (Object.keys(horarios) as Datos["horario"][]).find(
                            (k) => horarios[k] === l
                          )!
                        )
                      }
                      options={Object.values(horarios)}
                    />
                  </Field>
                </Seccion>
                <Resumen titulo="Tu solicitud" paso={0} ir={ir}>
                  <Lista
                    items={[
                      ["Seguro", seguros[d.seguro]],
                      ["Inmueble", `${d.tipo} · ${d.direccion}, ${d.ciudad}`],
                      ["Valor a asegurar", formatCOP(d.valor)],
                      ["Protección", protecciones[d.proteccion]],
                      ...((conContenidos
                        ? [
                            ["Cosas del hogar", formatCOP(totalContenidos)],
                            ...(d.tieneObjetos === "si"
                              ? [
                                  [
                                    "Objetos de valor",
                                    `${d.tiposObjeto.join(", ")} · ${formatCOP(d.valorObjetos)}`,
                                  ],
                                ]
                              : []),
                          ]
                        : []) as [string, string][]),
                    ]}
                  />
                </Resumen>
                <Field campo="sg-acepta">
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <Checkbox
                      checked={acepta}
                      onCheckedChange={(v) => setAcepta(v === true)}
                      aria-label="Autorizo el tratamiento de mis datos personales"
                    />
                    <span>
                      Autorizo el tratamiento de mis datos personales para
                      recibir información, asesoría y cotizaciones de seguros y
                      servicios financieros, según la{" "}
                      <a
                        href="/politica-de-datos/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline"
                      >
                        política de tratamiento de datos
                      </a>
                      .
                    </span>
                  </label>
                </Field>
              </>
            )}
          </ErroresDeCampos>

          <AvisoErrores errores={err} />
          {pie}
        </Card>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Card className="gap-1 p-4">
            <h3 className="text-lg">Tu solicitud</h3>
            <Rows
              items={[
                ["Seguro", seguros[d.seguro]],
                ["Inmueble", paso >= 2 ? `${d.tipo}, ${d.ciudad || "—"}` : "—"],
                ["Valor", paso >= 3 && d.valor ? formatCOP(d.valor) : "—"],
                [
                  "Lo de dentro",
                  paso >= 4 && !conContenidos
                    ? "No aplica"
                    : paso >= 5 && totalContenidos + totalObjetos
                      ? formatCOP(totalContenidos + totalObjetos)
                      : "—",
                ],
              ]}
            />
            <Ayuda>Se guarda solo cada vez que continúas.</Ayuda>
          </Card>
          <Note title="Cotizar no tiene costo">
            Un asesor de Serrano compara opciones de varias aseguradoras.
            Contratas solo si quieres.
          </Note>
        </aside>
      </div>
    </>
  )
}

export function SeguroWizard() {
  return (
    <Suspense fallback={null}>
      <Wizard />
    </Suspense>
  )
}
