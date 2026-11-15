"use client"

import Link from "@/components/site/link"
import {
  Building2,
  Ellipsis,
  Flame,
  HeartHandshake,
  Home,
  PenLine,
  ShieldCheck,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import {
  BackLink,
  Field,
  MoneyInput,
  Note,
  PageHead,
  RadioTiles,
  ResultCard,
  Rows,
  Stepper,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input, PhoneInput, Select } from "@/components/ui/input"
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
const P_CONTENIDOS = 5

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

const meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
]
const anioActual = 2026
const anios = Array.from({ length: 70 }, (_, i) => String(anioActual - 18 - i))
const departamentos = [
  "Santander", "Antioquia", "Atlántico", "Bogotá D. C.", "Boyacá",
  "Cundinamarca", "Norte de Santander", "Valle del Cauca", "Otro",
]
const actividades = ["Empleado", "Independiente", "Pensionado", "Hogar", "Estudiante", "Otra"]
const objetos = ["Joyas", "Relojes", "Obras de arte", "Colecciones", "Otros"]
const contenidos = [
  ["electro", "Electrodomésticos y equipos eléctricos"],
  ["muebles", "Muebles"],
  ["mejoras", "Mejoras locativas"],
  ["camaras", "Cámaras y sistemas de seguridad"],
  ["computo", "Equipos de cómputo"],
  ["personales", "Artículos personales"],
] as const
type Contenido = (typeof contenidos)[number][0]

/** Datos del inmueble de la cuenta de ejemplo (se precargan al elegirlo). */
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
    pisosTorre: "",
    pisoInmueble: "",
    valor: 350000000,
    reconstruccion: 0,
    hipoteca: "no",
    poliza: "no",
    conjunto: "si",
    vigilancia: "si",
    observaciones: "",
    proteccion: "ambos",
    montos: { electro: 0, muebles: 0, mejoras: 0, camaras: 0, computo: 0, personales: 0 },
    tieneObjetos: "no",
    tiposObjeto: [],
    valorObjetos: 0,
    descObjetos: "",
    contacto: nombre,
    indContacto: "+57",
    celContacto: "300 123 4567",
    horario: "cualquiera",
  }
}

function errores(d: Datos, paso: number): Record<string, string> {
  const e: Record<string, string> = {}
  if (paso === 1) {
    if (!d.nombre.trim()) e.nombre = "Escribe tus nombres y apellidos."
    const n = soloDigitos(d.doc)
    if (n.length < 5 || n.length > 12) e.doc = "Escribe un número de 5 a 12 dígitos."
    if (!d.dia || !d.mes || !d.anio) e.nacimiento = "Elige día, mes y año."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) e.correo = "Escribe un correo válido."
    if (soloDigitos(d.celular).length !== 10) e.celular = "Escribe un celular de 10 dígitos."
    if (!d.actividad) e.actividad = "Elige tu actividad económica."
  }
  if (paso === 2) {
    if (!d.direccion.trim()) e.direccion = "Escribe la dirección del inmueble."
    if (!d.ciudad.trim()) e.ciudad = "Escribe la ciudad o el municipio."
    if (!d.estrato) e.estrato = "Elige el estrato."
    if (!Number(d.area)) e.area = "Escribe el área en m²."
    const a = Number(d.anioConst)
    if (!a || a < 1800 || a > anioActual) e.anioConst = "Escribe un año válido."
  }
  if (paso === 3) {
    if (d.valor <= 0) e.valor = "Escribe el valor que quieres asegurar."
  }
  if (paso === 5) {
    const total = Object.values(d.montos).reduce((s, n) => s + n, 0)
    if (total <= 0 && d.tieneObjetos === "no")
      e.montos = "Escribe el valor de al menos una cosa que quieras asegurar."
    if (d.tieneObjetos === "si") {
      if (d.tiposObjeto.length === 0) e.tiposObjeto = "Elige al menos un tipo de objeto."
      if (d.valorObjetos <= 0) e.valorObjetos = "Escribe el valor aproximado."
    }
  }
  if (paso === 6) {
    if (!d.contacto.trim()) e.contacto = "Escribe a quién llamamos."
    if (soloDigitos(d.celContacto).length !== 10)
      e.celContacto = "Escribe un celular de 10 dígitos."
  }
  return e
}

const dosCols =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc(50%_-_10px))),1fr))]"

function Titulo({ h, p }: { h: string; p: string }) {
  return (
    <div>
      <h2 className="text-[24px]">{h}</h2>
      <p className="mt-1 text-[14px]">{p}</p>
    </div>
  )
}

function Pregunta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <b>{titulo}</b>
      {children}
    </div>
  )
}

function MsgError({ children }: { children?: string }) {
  return children ? (
    <span role="alert" className="text-[14px] font-semibold text-destructive">
      {children}
    </span>
  ) : null
}

function SiNoTiles({
  label,
  value,
  onChange,
}: {
  label: string
  value: SiNo
  onChange: (v: SiNo) => void
}) {
  return (
    <Pregunta titulo={label}>
      <RadioTiles
        label={label}
        cols={2}
        value={value}
        onChange={onChange}
        options={[
          { value: "si", title: "Sí" },
          { value: "no", title: "No" },
        ]}
      />
    </Pregunta>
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
  const [intento, setIntento] = useState(false)
  const [acepta, setAcepta] = useState(false)
  const [enviada, setEnviada] = useState<string | null>(null)
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) =>
    setD((x) => ({ ...x, [k]: v }))

  const conContenidos = d.proteccion !== "inmueble"
  const err = errores(d, paso)
  const ver = (k: string) => (intento ? err[k] : undefined)
  const bad = (k: string) => (intento && err[k] ? true : undefined)

  function ir(p: number) {
    setPaso(p)
    setIntento(false)
    window.scrollTo({ top: 0 })
  }
  function siguiente() {
    setIntento(true)
    if (Object.keys(err).length > 0) return
    ir(paso === 4 && !conContenidos ? 6 : paso + 1)
  }
  function atras() {
    ir(paso === 6 && !conContenidos ? 4 : paso - 1)
  }
  function elegirOrigen(o: Datos["origen"]) {
    setD((x) =>
      o === "propio"
        ? { ...x, origen: o, ...inmueblePropio }
        : {
            ...x,
            origen: o,
            direccion: "",
            ciudad: "",
            estrato: "",
            area: "",
            anioConst: "",
            pisos: "",
          }
    )
  }
  function enviar() {
    setIntento(true)
    if (Object.keys(err).length > 0 || !acepta) return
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
  const horarios = { manana: "En la mañana", tarde: "En la tarde", cualquiera: "Cualquier horario" }

  if (enviada) {
    return (
      <>
        <PageHead title="Solicitud enviada" subtitle="Ya la estamos revisando." />
        <Stepper steps={pasos} now={pasos.length} />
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
            <h3 className="text-2xl">Qué sigue</h3>
            <Badge variant="info">En cotización</Badge>
          </div>
          <Rows
            items={[
              ["Seguro", seguros[d.seguro]],
              ["Te llamamos", `${d.indContacto} ${d.celContacto} · ${horarios[d.horario].toLowerCase()}`],
            ]}
          />
          <Timeline
            items={[
              { state: "done", title: "Solicitud enviada", text: "Hoy" },
              { state: "now", title: "Revisión de tus datos", text: "Un asesor de Serrano la revisa" },
              { state: "todo", title: "Cotizaciones de las aseguradoras", text: "Te las presentamos por teléfono y aquí" },
              { state: "todo", title: "Eliges y contratas en línea", text: "Pagas y descargas tu póliza desde tu cuenta" },
            ]}
          />
        </Card>
      </>
    )
  }

  const pie = (
    <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
      {paso === 0 ? (
        <Link href="/plataforma/proteccion" className={buttonVariants({ variant: "ghost" })}>
          Cancelar
        </Link>
      ) : (
        <Button variant="ghost" onClick={atras}>
          ← Atrás
        </Button>
      )}
      {paso < 6 ? (
        <div className="flex gap-3 max-sm:flex-col-reverse">
          <Link href="/plataforma" className={buttonVariants({ variant: "outline" })}>
            Guardar y seguir después
          </Link>
          <Button onClick={siguiente}>Continuar</Button>
        </div>
      ) : (
        <Button onClick={enviar}>Enviar solicitud</Button>
      )}
    </div>
  )

  const estadoPaso = (k: number) => {
    if (k === P_CONTENIDOS && !conContenidos && paso > 4) return "No aplica"
    return k < paso ? "✓ Listo" : k === paso ? "En curso" : "Pendiente"
  }

  return (
    <>
      <PageHead
        title="Cotizar un seguro"
        subtitle={`Paso ${paso + 1} de 7 · se guarda automáticamente`}
        actions={<BackLink href="/plataforma/proteccion">Mis seguros</BackLink>}
      />
      <Stepper steps={pasos} now={paso} />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card key={paso} className="step-in gap-6">
          {paso === 0 && (
            <>
              <Titulo
                h="¿Qué seguro quieres cotizar?"
                p="Elige uno. Las preguntas que siguen son las mismas para los tres."
              />
              <RadioTiles
                label="Tipo de seguro"
                value={d.seguro}
                onChange={(v) => set("seguro", v)}
                options={[
                  { value: "hogar", title: seguros.hogar, text: "Tu casa o apartamento y lo que hay dentro.", icon: <Home aria-hidden /> },
                  { value: "vida", title: seguros.vida, text: "Protege a tu familia de la deuda de tu crédito.", icon: <HeartHandshake aria-hidden /> },
                  { value: "incendio", title: seguros.incendio, text: "La estructura del inmueble. Se pide con el crédito.", icon: <Flame aria-hidden /> },
                ]}
              />
              <p className="text-[14px]">
                ¿No sabes cuál elegir?{" "}
                <a
                  href="/proteccion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  Mira qué cubre cada uno
                </a>
                .
              </p>
            </>
          )}

          {paso === 1 && (
            <>
              <Titulo
                h="Tus datos como tomador"
                p="Los traemos de tu perfil. Revisa que estén bien."
              />
              <Field label="Nombres y apellidos" error={ver("nombre")}>
                {(id) => (
                  <Input id={id} value={d.nombre} aria-invalid={bad("nombre")} onChange={(e) => set("nombre", e.target.value)} />
                )}
              </Field>
              <div className={dosCols}>
                <Field label="Tipo de documento">
                  {(id) => (
                    <Select id={id} value={d.tipoDoc} onChange={(e) => set("tipoDoc", e.target.value)}>
                      <option>Cédula de ciudadanía</option>
                      <option>Cédula de extranjería</option>
                      <option>Pasaporte</option>
                    </Select>
                  )}
                </Field>
                <Field label="Número de identificación" error={ver("doc")}>
                  {(id) => (
                    <Input id={id} inputMode="numeric" value={d.doc} aria-invalid={bad("doc")} onChange={(e) => set("doc", soloDigitos(e.target.value))} />
                  )}
                </Field>
              </div>
              <Pregunta titulo="Fecha de nacimiento">
                <div className="grid grid-cols-3 gap-3">
                  <Select aria-label="Día" value={d.dia} onChange={(e) => set("dia", e.target.value)}>
                    <option value="">Día</option>
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </Select>
                  <Select aria-label="Mes" value={d.mes} onChange={(e) => set("mes", e.target.value)}>
                    <option value="">Mes</option>
                    {meses.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </Select>
                  <Select aria-label="Año" value={d.anio} onChange={(e) => set("anio", e.target.value)}>
                    <option value="">Año</option>
                    {anios.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </Select>
                </div>
                <MsgError>{ver("nacimiento")}</MsgError>
              </Pregunta>
              <div className={dosCols}>
                <Field label="Correo electrónico" error={ver("correo")}>
                  {(id) => (
                    <Input id={id} type="email" value={d.correo} aria-invalid={bad("correo")} onChange={(e) => set("correo", e.target.value)} />
                  )}
                </Field>
                <Field label="Celular" error={ver("celular")}>
                  {(id) => (
                    <PhoneInput id={id} name="celular" codigo={d.ind} onCodigoChange={(c) => set("ind", c)} value={d.celular} aria-invalid={bad("celular")} onChange={(e) => set("celular", e.target.value)} />
                  )}
                </Field>
                <Field label="Actividad económica" error={ver("actividad")}>
                  {(id) => (
                    <Select id={id} value={d.actividad} onChange={(e) => set("actividad", e.target.value)}>
                      <option value="">Elige una opción</option>
                      {actividades.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
            </>
          )}

          {paso === 2 && (
            <>
              <Titulo
                h="¿Qué inmueble quieres asegurar?"
                p="Elige uno de tus inmuebles y llenamos los datos por ti, o escríbelo."
              />
              <RadioTiles
                label="Inmueble a asegurar"
                cols={2}
                value={d.origen}
                onChange={elegirOrigen}
                options={[
                  { value: "propio", title: "Casa en Cabecera del Llano", text: "De tus inmuebles · Bucaramanga", icon: <Home aria-hidden /> },
                  { value: "otro", title: "Otro inmueble", text: "Lo escribo yo", icon: <PenLine aria-hidden /> },
                ]}
              />
              <Pregunta titulo="Tipo de vivienda">
                <RadioTiles
                  label="Tipo de vivienda"
                  value={d.tipo}
                  onChange={(v) => set("tipo", v)}
                  options={[
                    { value: "Casa", title: "Casa", icon: <Home aria-hidden /> },
                    { value: "Apartamento", title: "Apartamento", icon: <Building2 aria-hidden /> },
                    { value: "Otro", title: "Otro", icon: <Ellipsis aria-hidden /> },
                  ]}
                />
              </Pregunta>
              <Field
                label="Dirección del inmueble"
                hint="La dirección exacta del inmueble que se asegura."
                error={ver("direccion")}
              >
                {(id) => (
                  <Input id={id} value={d.direccion} placeholder="Por ejemplo, Carrera 33 #45-20" aria-invalid={bad("direccion")} onChange={(e) => set("direccion", e.target.value)} />
                )}
              </Field>
              <div className={dosCols}>
                <Field label="Departamento">
                  {(id) => (
                    <Select id={id} value={d.departamento} onChange={(e) => set("departamento", e.target.value)}>
                      {departamentos.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Ciudad o municipio" error={ver("ciudad")}>
                  {(id) => (
                    <Input id={id} value={d.ciudad} aria-invalid={bad("ciudad")} onChange={(e) => set("ciudad", e.target.value)} />
                  )}
                </Field>
                <Field label="Estrato" error={ver("estrato")}>
                  {(id) => (
                    <Select id={id} value={d.estrato} aria-invalid={bad("estrato")} onChange={(e) => set("estrato", e.target.value)}>
                      <option value="">Elige</option>
                      {["1", "2", "3", "4", "5", "6"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Área aproximada (m²)" error={ver("area")}>
                  {(id) => (
                    <Input id={id} inputMode="numeric" value={d.area} aria-invalid={bad("area")} onChange={(e) => set("area", soloDigitos(e.target.value))} />
                  )}
                </Field>
                <Field label="Año de construcción" error={ver("anioConst")}>
                  {(id) => (
                    <Input id={id} inputMode="numeric" maxLength={4} value={d.anioConst} aria-invalid={bad("anioConst")} onChange={(e) => set("anioConst", soloDigitos(e.target.value))} />
                  )}
                </Field>
                {d.tipo === "Casa" && (
                  <Field label="Número de pisos de la casa">
                    {(id) => (
                      <Input id={id} inputMode="numeric" value={d.pisos} onChange={(e) => set("pisos", soloDigitos(e.target.value))} />
                    )}
                  </Field>
                )}
                {d.tipo === "Apartamento" && (
                  <>
                    <Field label="Pisos de la torre">
                      {(id) => (
                        <Input id={id} inputMode="numeric" value={d.pisosTorre} onChange={(e) => set("pisosTorre", soloDigitos(e.target.value))} />
                      )}
                    </Field>
                    <Field label="Piso del apartamento">
                      {(id) => (
                        <Input id={id} inputMode="numeric" value={d.pisoInmueble} onChange={(e) => set("pisoInmueble", soloDigitos(e.target.value))} />
                      )}
                    </Field>
                  </>
                )}
              </div>
            </>
          )}

          {paso === 3 && (
            <>
              <Titulo
                h="Valor y situación del inmueble"
                p="Con esto la aseguradora calcula cuánto cuesta tu seguro."
              />
              <div className={dosCols}>
                <Field label="Valor comercial a asegurar" error={ver("valor")}>
                  {(id) => (
                    <MoneyInput id={id} value={d.valor} onChange={(n) => set("valor", n)} invalid={bad("valor")} />
                  )}
                </Field>
                <Field
                  label="Valor aproximado de reconstrucción"
                  hint="¿No lo sabes? Déjalo en blanco y el asesor te ayuda."
                >
                  {(id) => (
                    <MoneyInput id={id} value={d.reconstruccion} onChange={(n) => set("reconstruccion", n)} />
                  )}
                </Field>
              </div>
              <div className={dosCols}>
                <SiNoTiles label="¿Tiene crédito hipotecario?" value={d.hipoteca} onChange={(v) => set("hipoteca", v)} />
                <SiNoTiles label="¿Ya tiene una póliza de hogar?" value={d.poliza} onChange={(v) => set("poliza", v)} />
                <SiNoTiles label="¿Está en conjunto cerrado?" value={d.conjunto} onChange={(v) => set("conjunto", v)} />
                <SiNoTiles label="¿Tiene vigilancia privada?" value={d.vigilancia} onChange={(v) => set("vigilancia", v)} />
              </div>
              <Field label="Observaciones (opcional)">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={3}
                    placeholder="Algo que el asesor deba saber del inmueble"
                    value={d.observaciones}
                    onChange={(e) => set("observaciones", e.target.value)}
                  />
                )}
              </Field>
            </>
          )}

          {paso === 4 && (
            <>
              <Titulo
                h="¿Qué quieres proteger?"
                p="Elige una opción. Puedes cambiarla hasta enviar la solicitud."
              />
              <RadioTiles
                label="Protección que deseas"
                value={d.proteccion}
                onChange={(v) => set("proteccion", v)}
                options={[
                  { value: "inmueble", title: protecciones.inmueble, text: "La construcción: paredes, techos y pisos." },
                  { value: "contenidos", title: protecciones.contenidos, text: "Muebles, electrodomésticos y objetos." },
                  { value: "ambos", title: protecciones.ambos, text: "Las dos cosas en una sola póliza." },
                ]}
              />
              <p className="text-[14px] text-muted-foreground" aria-live="polite">
                {conContenidos
                  ? "En el siguiente paso nos cuentas cuánto vale lo que hay dentro."
                  : "Como solo proteges el inmueble, pasas directo a Contacto."}
              </p>
            </>
          )}

          {paso === 5 && (
            <>
              <Titulo
                h="Lo que hay dentro de tu inmueble"
                p="Escribe un valor aproximado. Deja en blanco lo que no quieras asegurar."
              />
              <div className={dosCols}>
                {contenidos.map(([k, label]) => (
                  <Field key={k} label={label}>
                    {(id) => (
                      <MoneyInput
                        id={id}
                        value={d.montos[k]}
                        onChange={(n) => set("montos", { ...d.montos, [k]: n })}
                        invalid={bad("montos")}
                      />
                    )}
                  </Field>
                ))}
              </div>
              <MsgError>{ver("montos")}</MsgError>
              <div className="flex flex-col gap-5 border-t border-border pt-5">
                <div>
                  <h3 className="text-[19px]">Objetos de valor</h3>
                  <p className="mt-1 text-[14px]">
                    Joyas, relojes, arte o colecciones que quieras asegurar aparte.
                  </p>
                </div>
                <SiNoTiles
                  label="¿Tienes objetos de valor para asegurar?"
                  value={d.tieneObjetos}
                  onChange={(v) => set("tieneObjetos", v)}
                />
                {d.tieneObjetos === "si" && (
                  <>
                    <Pregunta titulo="¿Qué tipo de objetos?">
                      <div className="flex flex-wrap gap-x-7 gap-y-3">
                        {objetos.map((o) => (
                          <label key={o} className="flex cursor-pointer items-center gap-3">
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
                      <MsgError>{ver("tiposObjeto")}</MsgError>
                    </Pregunta>
                    <div className={dosCols}>
                      <Field label="Valor aproximado de los objetos" error={ver("valorObjetos")}>
                        {(id) => (
                          <MoneyInput id={id} value={d.valorObjetos} onChange={(n) => set("valorObjetos", n)} invalid={bad("valorObjetos")} />
                        )}
                      </Field>
                    </div>
                    <Field label="Descripción de los objetos">
                      {(id) => (
                        <Textarea
                          id={id}
                          rows={3}
                          placeholder="Por ejemplo, anillo en oro y un reloj automático"
                          value={d.descObjetos}
                          onChange={(e) => set("descObjetos", e.target.value)}
                        />
                      )}
                    </Field>
                  </>
                )}
              </div>
            </>
          )}

          {paso === 6 && (
            <>
              <Titulo
                h="¿Cómo te contactamos?"
                p="Un asesor te llama para entregarte las opciones de seguro."
              />
              <div className={dosCols}>
                <Field label="Nombre para contacto" error={ver("contacto")}>
                  {(id) => (
                    <Input id={id} value={d.contacto} aria-invalid={bad("contacto")} onChange={(e) => set("contacto", e.target.value)} />
                  )}
                </Field>
                <Field label="Celular de contacto" error={ver("celContacto")}>
                  {(id) => (
                    <PhoneInput id={id} name="celContacto" codigo={d.indContacto} onCodigoChange={(c) => set("indContacto", c)} value={d.celContacto} aria-invalid={bad("celContacto")} onChange={(e) => set("celContacto", e.target.value)} />
                  )}
                </Field>
              </div>
              <Pregunta titulo="¿En qué horario prefieres que te llamemos?">
                <RadioTiles
                  label="Horario preferido"
                  value={d.horario}
                  onChange={(v) => set("horario", v)}
                  options={[
                    { value: "manana", title: "Mañana" },
                    { value: "tarde", title: "Tarde" },
                    { value: "cualquiera", title: "Cualquier horario" },
                  ]}
                />
              </Pregunta>
              <section className="rounded-xl border border-border p-5">
                <div className="mb-1 flex items-center justify-between">
                  <b className="text-lg">Tu solicitud</b>
                  <button
                    type="button"
                    onClick={() => ir(0)}
                    className="cursor-pointer font-semibold underline"
                  >
                    Editar
                  </button>
                </div>
                <Rows
                  items={[
                    ["Seguro", seguros[d.seguro]],
                    ["Inmueble", `${d.tipo} · ${d.direccion}, ${d.ciudad}`],
                    ["Valor a asegurar", formatCOP(d.valor)],
                    [
                      "Protección",
                      conContenidos && totalContenidos > 0
                        ? `${protecciones[d.proteccion]} · ${formatCOP(totalContenidos)}`
                        : protecciones[d.proteccion],
                    ],
                    ...(conContenidos && d.tieneObjetos === "si"
                      ? ([
                          [
                            "Objetos de valor",
                            `${d.tiposObjeto.join(", ")} · ${formatCOP(d.valorObjetos)}`,
                          ],
                        ] as [string, string][])
                      : []),
                  ]}
                />
              </section>
              <label className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  checked={acepta}
                  onCheckedChange={(v) => setAcepta(v === true)}
                  aria-label="Autorizo el tratamiento de mis datos personales"
                  className="mt-0.5"
                />
                <span>
                  Autorizo el tratamiento de mis datos personales para recibir
                  información, asesoría y cotizaciones de seguros y servicios
                  financieros, según la{" "}
                  <a href="/politica-de-datos/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                    política de tratamiento de datos
                  </a>
                  .
                </span>
              </label>
              {intento && !acepta && (
                <MsgError>Debes autorizar el tratamiento de datos para enviar la solicitud.</MsgError>
              )}
            </>
          )}

          {pie}
        </Card>

        <aside className="flex flex-col gap-4">
          <Note title="Cotizar no tiene costo">
            Un asesor de Serrano compara opciones de varias aseguradoras.
            Contratas solo si quieres.
          </Note>
          {paso > 0 && (
            <Card className="gap-2 p-5">
              <span className="text-[14px] text-muted-foreground">Estás cotizando</span>
              <div className="flex items-center gap-3">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-accent">
                  <ShieldCheck aria-hidden className="size-[18px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <b>{seguros[d.seguro]}</b>
                  {paso > 2 && d.direccion && (
                    <span className="truncate text-[14px] text-muted-foreground">
                      {d.tipo} · {d.direccion}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => ir(0)}
                  className="cursor-pointer text-[14px] font-semibold underline"
                >
                  Cambiar
                </button>
              </div>
            </Card>
          )}
          <Card className="gap-3 p-5">
            <h3 className="flex items-center gap-2 text-lg">
              <ShieldCheck aria-hidden className="size-5" />
              Lo que llevas
            </h3>
            <ul className="flex flex-col">
              {pasos.map((t, k) => (
                <li
                  key={t}
                  className="flex items-baseline justify-between gap-3 border-t border-border py-2 first:border-t-0"
                >
                  {t}
                  <span className="text-muted-foreground">{estadoPaso(k)}</span>
                </li>
              ))}
            </ul>
            <span className="text-[14px] text-muted-foreground">
              Se guarda solo cada vez que continúas.
            </span>
          </Card>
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
