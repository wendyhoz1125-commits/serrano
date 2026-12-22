"use client"

import Link from "@/components/site/link"
import {
  Armchair,
  Briefcase,
  Home,
  Search,
  ShieldCheck,
  Store,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState, useSyncExternalStore } from "react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { DocumentoCredito } from "@/components/platform/documento-credito"
import {
  BackLink,
  Banner,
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
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input, PhoneInput, Select } from "@/components/ui/input"
import { useCompraCredito } from "@/lib/credito-compra"
import {
  RENTA,
  borrarBorrador,
  borrarSimulacion,
  documentosCredito,
  guardarBorrador,
  guardarSolicitud,
  leerSimulacion,
  numeroSolicitud,
  revisarDocumento,
  useBorrador,
  useCreditoCompra,
  type CompraCredito,
  type SolicitudCredito,
} from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
import { useNombre } from "@/lib/session"

const pasos = [
  "Tus datos",
  "Contacto",
  "Ingresos",
  "Tu crédito",
  "Documentos",
  "Revisión",
]
const ULTIMO = pasos.length - 1
const entidades = ["Bancolombia", "Davivienda", "Banco de Bogotá"]

const meses = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
]
const anioActual = 2026
const anios = Array.from({ length: 70 }, (_, i) => String(anioActual - 18 - i))
const plazos = Array.from({ length: 6 }, (_, i) => String(5 + i * 5))
const ciudades = [
  "Bucaramanga",
  "Floridablanca",
  "Girón",
  "Piedecuesta",
  "Bogotá",
  "Medellín",
  "Cali",
  "Otra ciudad",
]

type Datos = {
  nombres: string
  apellidos: string
  dia: string
  mes: string
  anio: string
  tipoDoc: string
  doc: string
  doc2: string
  genero: string
  ind: string
  celular: string
  celular2: string
  correo: string
  correo2: string
  ocupacion: "asalariado" | "pensionado" | "independiente"
  ingresos: number
  ciudad: string
  segundo: boolean
  tipoCredito: string
  vivienda: string
  plazo: string
  monto: number
  cuota: number
  conInmueble: "si" | "no"
  valor: number
  /** Entidad que prefiere: es una guía para el asesor, no una elección. */
  preferencia: string
  /** Documentos que ya pasaron la revisión: nombre → archivo. */
  documentos: Record<string, string>
  compra?: CompraCredito
}

const inicial: Datos = {
  nombres: "",
  apellidos: "",
  dia: "",
  mes: "",
  anio: "",
  tipoDoc: "Cédula de ciudadanía",
  doc: "",
  doc2: "",
  genero: "",
  ind: "+57",
  celular: "",
  celular2: "",
  correo: "",
  correo2: "",
  ocupacion: "asalariado",
  ingresos: 0,
  ciudad: "Bucaramanga",
  segundo: false,
  tipoCredito: "Crédito de vivienda",
  vivienda: "Vivienda usada",
  plazo: "20",
  monto: 0,
  cuota: 0,
  conInmueble: "no",
  valor: 0,
  preferencia: "",
  documentos: {},
}

const soloDigitos = (s: string) => s.replace(/\D/g, "")

function errores(d: Datos, paso: number): Record<string, string> {
  const e: Record<string, string> = {}
  if (paso === 0) {
    if (!d.nombres.trim()) e.nombres = "Escribe tus nombres."
    if (!d.apellidos.trim()) e.apellidos = "Escribe tus apellidos."
    if (!d.dia || !d.mes || !d.anio) e.nacimiento = "Elige día, mes y año."
    else {
      const edad = anioActual - Number(d.anio)
      if (edad >= 75)
        e.nacimiento = "Para este crédito debes tener menos de 75 años."
    }
    const n = soloDigitos(d.doc)
    if (n.length < 5 || n.length > 12)
      e.doc = "Escribe un número de 5 a 12 dígitos."
    if (d.doc2 !== d.doc || !d.doc2) e.doc2 = "Los números no coinciden."
  }
  if (paso === 1) {
    if (soloDigitos(d.celular).length !== 10)
      e.celular = "Escribe un celular de 10 dígitos."
    if (soloDigitos(d.celular2) !== soloDigitos(d.celular) || !d.celular2)
      e.celular2 = "Los números no coinciden."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo))
      e.correo = "Escribe un correo válido."
    if (
      d.correo2.trim().toLowerCase() !== d.correo.trim().toLowerCase() ||
      !d.correo2
    )
      e.correo2 = "Los correos no coinciden."
  }
  if (paso === 2) {
    if (d.ingresos <= 0) e.ingresos = "Escribe tus ingresos mensuales."
  }
  if (paso === 3) {
    if (d.monto <= 0) e.monto = "Escribe cuánto necesitas."
    if (d.conInmueble === "si" || d.compra) {
      if (d.valor <= 0) e.valor = "Escribe el valor del inmueble."
      else if (d.monto > d.valor)
        e.monto = "No puede ser más que el valor del inmueble."
    }
  }
  if (paso === 4)
    for (const t of documentosCredito(d.ocupacion))
      if (!d.documentos[t]) e[t] = "Falta este documento."
  return e
}

const dosCols =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc(50%_-_10px))),1fr))]"

const nada = () => () => {}

/** Solicitud de crédito. Llega con lo que ya se sabe: el borrador, la simulación
    o la compra (`?compra=` con la oferta aceptada o el proyecto). */
export function CreditWizard() {
  return (
    <Suspense fallback={null}>
      <Comienzo />
    </Suspense>
  )
}

function Comienzo() {
  const id = useSearchParams().get("compra")
  const borrador = useBorrador()
  const compra = useCompraCredito(id)
  const listo = useSyncExternalStore(
    nada,
    () => true,
    () => false
  )
  if (!listo) return null
  const guardado = borrador?.d as Partial<Datos> | undefined
  const d: Datos = { ...inicial, ...guardado }
  /* Mismo borrador y misma compra: sigue donde quedó. */
  const mismo = !!borrador && (!compra || guardado?.compra?.id === compra.id)
  if (compra && !mismo) {
    const { id, nombre, href, valor, monto, vivienda } = compra
    Object.assign(d, {
      compra: { id, nombre, href },
      conInmueble: "si",
      tipoCredito: "Crédito de vivienda",
      valor,
      monto,
      cuota: Math.max(valor - monto, 0),
      vivienda,
    })
  } else if (!compra) {
    const sim = leerSimulacion()
    if (sim && !d.compra)
      Object.assign(d, sim, {
        conInmueble: sim.valor ? "si" : "no",
        cuota: Math.max(sim.valor - sim.monto, 0),
      })
  }
  return (
    <Asistente
      key={id ?? "nueva"}
      comienzo={{ d, paso: mismo ? borrador.paso : 0 }}
    />
  )
}

function Asistente({ comienzo }: { comienzo: { d: Datos; paso: number } }) {
  const nombre = useNombre()
  const router = useRouter()
  const [paso, setPaso] = useState(comienzo.paso)
  const [d, setD] = useState<Datos>(comienzo.d)
  const [intento, setIntento] = useState(false)
  const [acepta, setAcepta] = useState(false)
  const [enviada, setEnviada] = useState<string | null>(null)
  /* Documentos que la revisión no aceptó, y cuántas veces. */
  const [malos, setMalos] = useState<Record<string, string>>({})
  const [rechazos, setRechazos] = useState<Record<string, number>>({})
  const deCompra = useCreditoCompra(d.compra?.id ?? "")
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) =>
    setD((x) => ({ ...x, [k]: v }))

  const err = errores(d, paso)
  const ver = (k: string) => (intento ? err[k] : undefined)
  const bad = (k: string) => (intento && err[k] ? true : undefined)

  function subir(nombre: string, archivo: string) {
    const problema = revisarDocumento(archivo)
    const documentos = { ...d.documentos }
    delete documentos[nombre]
    if (!problema) documentos[nombre] = archivo
    set("documentos", documentos)
    setMalos((x) => ({ ...x, [nombre]: problema ?? "" }))
    if (problema) setRechazos((x) => ({ ...x, [nombre]: (x[nombre] ?? 0) + 1 }))
  }
  function siguiente() {
    setIntento(true)
    if (Object.keys(err).length === 0) {
      setPaso(paso + 1)
      setIntento(false)
    }
  }
  function ir(p: number) {
    setPaso(p)
    setIntento(false)
  }
  function enviar() {
    setIntento(true)
    if (!acepta) return
    const id = numeroSolicitud()
    const s: SolicitudCredito = {
      id,
      titulo: `${d.tipoCredito} · ${d.vivienda.toLowerCase()}`,
      detalle: `${
        d.compra
          ? d.compra.nombre
          : d.conInmueble === "si"
            ? "Inmueble escogido"
            : "Sin inmueble escogido"
      } · enviada hoy`,
      compra: d.compra,
      monto: d.monto,
      plazo: Number(d.plazo),
      estado: "estudio",
      etapa: 2,
      enviada: "hoy",
      nueva: true,
    }
    guardarSolicitud(s)
    borrarBorrador()
    borrarSimulacion()
    setEnviada(id)
  }

  if (enviada) {
    return (
      <>
        <PageHead
          title="Solicitud enviada"
          subtitle="Ya la estamos revisando."
        />
        <Stepper steps={pasos} now={pasos.length} />
        <ResultCard
          title="Recibimos tu solicitud"
          chip={`Solicitud ${enviada}`}
          actions={
            <>
              <Link
                href={`/plataforma/creditos/solicitud?id=${enviada}`}
                className={buttonVariants()}
              >
                Ver mi solicitud
              </Link>
              <Link
                href={d.compra?.href ?? "/plataforma"}
                className={buttonVariants({ variant: "outline" })}
              >
                {d.compra ? "Volver a mi compra" : "Volver al inicio"}
              </Link>
            </>
          }
        >
          {nombre ? `${nombre.split(" ")[0]}, tus` : "Tus"} documentos ya
          pasaron la revisión. Un asesor te contacta en máximo 2 días hábiles y
          gestiona el crédito con varias entidades.
          {d.compra && ` Quedó unida a ${d.compra.nombre}.`}
        </ResultCard>
        <Card className="gap-4">
          <h3 className="text-2xl">Qué sigue</h3>
          <Timeline
            items={[
              { state: "done", title: "Solicitud enviada", text: "Hoy" },
              {
                state: "now",
                title: "Gestión con las entidades",
                text: "Tu asesor pide las opciones",
              },
              {
                state: "todo",
                title: "Opciones para elegir",
                text: "Te avisamos por aquí y por correo",
              },
              {
                state: "todo",
                title: "Aceptas las condiciones",
                text: d.compra
                  ? "El crédito queda unido a tu compra"
                  : "Monto, tasa, plazo y vigencia",
              },
            ]}
          />
        </Card>
      </>
    )
  }

  if (deCompra.s && deCompra.s.estado !== "no_aprobada")
    return (
      <>
        <PageHead
          title="Solicitud de crédito"
          subtitle={d.compra?.nombre}
          actions={
            <BackLink href="/plataforma/creditos">Mis solicitudes</BackLink>
          }
        />
        <Banner tone="info" title="Ya pediste el crédito de esta compra">
          Cada compra lleva una sola solicitud. Sigue su estado o complétala
          desde allí.
        </Banner>
        <Link
          href={deCompra.href}
          className={buttonVariants({ className: "w-fit max-sm:w-full" })}
        >
          {deCompra.boton}
        </Link>
      </>
    )

  const pie = (
    <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
      {paso === 0 ? (
        <Link
          href="/plataforma/creditos"
          className={buttonVariants({
            variant: paso < ULTIMO ? "ghost" : "outline",
          })}
        >
          Cancelar
        </Link>
      ) : (
        <Button
          variant={paso < ULTIMO ? "ghost" : "outline"}
          onClick={() => ir(paso - 1)}
        >
          ← Atrás
        </Button>
      )}
      {paso < ULTIMO ? (
        <div className="flex gap-3 max-sm:flex-col-reverse">
          <Button
            variant="outline"
            onClick={() => {
              guardarBorrador({ d, paso })
              borrarSimulacion()
              router.push("/plataforma/creditos")
            }}
          >
            Guardar y seguir después
          </Button>
          <Button onClick={siguiente}>Continuar</Button>
        </div>
      ) : (
        <Button onClick={enviar}>Enviar solicitud</Button>
      )}
    </div>
  )

  const resumen: [string, number, [string, React.ReactNode][]][] = [
    [
      "Tus datos",
      0,
      [
        ["Nombre", `${d.nombres} ${d.apellidos}`],
        ["Nacimiento", `${d.dia} de ${d.mes.toLowerCase()} de ${d.anio}`],
        ["Documento", `${d.tipoDoc} · ${d.doc}`],
      ],
    ],
    [
      "Contacto",
      1,
      [
        ["Celular", `${d.ind} ${d.celular}`],
        ["Correo", d.correo],
      ],
    ],
    [
      "Ingresos",
      2,
      [
        ["Ocupación", d.ocupacion[0].toUpperCase() + d.ocupacion.slice(1)],
        ["Ingresos mensuales", formatCOP(d.ingresos)],
        ["Ciudad de trabajo", d.ciudad],
        ["Segundo solicitante", d.segundo ? "Sí, lo agrego" : "No"],
      ],
    ],
    [
      "Tu crédito",
      3,
      [
        ["Tipo", `${d.tipoCredito} · ${d.vivienda.toLowerCase()}`],
        ["Monto y plazo", `${formatCOP(d.monto)} a ${d.plazo} años`],
        ["Cuota inicial", d.cuota ? formatCOP(d.cuota) : "No indicada"],
        [
          "Inmueble",
          d.compra
            ? `${d.compra.nombre} · ${formatCOP(d.valor)}`
            : d.conInmueble === "si"
              ? `Valor ${formatCOP(d.valor)}`
              : "Todavía no escogido",
        ],
        ["Entidad que prefieres", d.preferencia || "Sin preferencia"],
      ],
    ],
    [
      "Documentos",
      4,
      [...documentosCredito(d.ocupacion), RENTA]
        .filter((t) => d.documentos[t])
        .map((t) => [t, "Revisado ✓"]),
    ],
  ]

  return (
    <>
      <PageHead
        title="Solicitud de crédito"
        subtitle={`Paso ${paso + 1} de ${pasos.length}`}
        actions={
          <BackLink href="/plataforma/creditos">Mis solicitudes</BackLink>
        }
      />
      <Stepper steps={pasos} now={paso} />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card key={paso} className="step-in gap-6">
          {paso === 0 && (
            <>
              <div>
                <h2 className="text-[24px]">Cuéntanos quién eres</h2>
                <p className="mt-1 text-[14px]">
                  Escríbelo como aparece en tu documento de identidad.
                </p>
              </div>
              <div className={dosCols}>
                <Field label="Nombres" error={ver("nombres")}>
                  {(id) => (
                    <Input
                      id={id}
                      value={d.nombres}
                      aria-invalid={bad("nombres")}
                      onChange={(e) => set("nombres", e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Apellidos" error={ver("apellidos")}>
                  {(id) => (
                    <Input
                      id={id}
                      value={d.apellidos}
                      aria-invalid={bad("apellidos")}
                      onChange={(e) => set("apellidos", e.target.value)}
                    />
                  )}
                </Field>
              </div>
              <div className="flex flex-col gap-2.5">
                <b>Fecha de nacimiento</b>
                <div className="grid grid-cols-3 gap-3">
                  <Select
                    aria-label="Día"
                    value={d.dia}
                    onChange={(e) => set("dia", e.target.value)}
                  >
                    <option value="">Día</option>
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </Select>
                  <Select
                    aria-label="Mes"
                    value={d.mes}
                    onChange={(e) => set("mes", e.target.value)}
                  >
                    <option value="">Mes</option>
                    {meses.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </Select>
                  <Select
                    aria-label="Año"
                    value={d.anio}
                    onChange={(e) => set("anio", e.target.value)}
                  >
                    <option value="">Año</option>
                    {anios.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </Select>
                </div>
                {(ver("nacimiento") ||
                  (d.anio && anioActual - Number(d.anio) >= 75)) && (
                  <span
                    role="alert"
                    className="text-[14px] font-semibold text-destructive"
                  >
                    {ver("nacimiento") ||
                      "Para solicitar un crédito de vivienda debes tener menos de 75 años."}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-3">
                <b>Documento de identidad</b>
                <div className={dosCols}>
                  <Field label="Tipo de documento">
                    {(id) => (
                      <Select
                        id={id}
                        value={d.tipoDoc}
                        onChange={(e) => set("tipoDoc", e.target.value)}
                      >
                        <option>Cédula de ciudadanía</option>
                        <option>Cédula de extranjería</option>
                        <option>Pasaporte</option>
                      </Select>
                    )}
                  </Field>
                  <Field label="Género (opcional)">
                    {(id) => (
                      <Select
                        id={id}
                        value={d.genero}
                        onChange={(e) => set("genero", e.target.value)}
                      >
                        <option value="">Prefiero no decirlo</option>
                        <option>Femenino</option>
                        <option>Masculino</option>
                        <option>Otro</option>
                      </Select>
                    )}
                  </Field>
                  <Field label="Número de documento" error={ver("doc")}>
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        value={d.doc}
                        aria-invalid={bad("doc")}
                        onChange={(e) =>
                          set("doc", soloDigitos(e.target.value))
                        }
                      />
                    )}
                  </Field>
                  <Field label="Confirma el número" error={ver("doc2")}>
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        value={d.doc2}
                        aria-invalid={bad("doc2")}
                        onChange={(e) =>
                          set("doc2", soloDigitos(e.target.value))
                        }
                      />
                    )}
                  </Field>
                </div>
              </div>
            </>
          )}

          {paso === 1 && (
            <>
              <div>
                <h2 className="text-[24px]">¿Cómo te contactamos?</h2>
                <p className="mt-1 text-[14px]">
                  Te avisamos aquí y por correo cuando haya novedades de tu
                  solicitud.
                </p>
              </div>
              <div className={dosCols}>
                <Field label="Celular" error={ver("celular")}>
                  {(id) => (
                    <PhoneInput
                      id={id}
                      name="celular"
                      onCodigoChange={(c) => set("ind", c)}
                      placeholder="300 123 4567"
                      value={d.celular}
                      aria-invalid={bad("celular")}
                      onChange={(e) => set("celular", e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Confirma el celular" error={ver("celular2")}>
                  {(id) => (
                    <PhoneInput
                      id={id}
                      name="celular2"
                      codigo={d.ind}
                      onCodigoChange={(c) => set("ind", c)}
                      placeholder="Confirma el número"
                      value={d.celular2}
                      aria-invalid={bad("celular2")}
                      onChange={(e) => set("celular2", e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Correo electrónico" error={ver("correo")}>
                  {(id) => (
                    <Input
                      id={id}
                      type="email"
                      value={d.correo}
                      aria-invalid={bad("correo")}
                      onChange={(e) => set("correo", e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Confirma el correo" error={ver("correo2")}>
                  {(id) => (
                    <Input
                      id={id}
                      type="email"
                      placeholder="Escríbelo otra vez"
                      value={d.correo2}
                      aria-invalid={bad("correo2")}
                      onChange={(e) => set("correo2", e.target.value)}
                    />
                  )}
                </Field>
              </div>
              <p className="text-[14px] text-muted-foreground">
                Usamos el celular solo para validar tu identidad y avisarte de
                tu solicitud.
              </p>
            </>
          )}

          {paso === 2 && (
            <>
              <div>
                <h2 className="text-[24px]">Cuéntanos de tus ingresos</h2>
                <p className="mt-1 text-[14px]">
                  Con esto la entidad financiera calcula cuánto puedes pedir.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <b>¿Cómo recibes tus ingresos?</b>
                <RadioTiles
                  label="Ocupación"
                  value={d.ocupacion}
                  onChange={(v) => set("ocupacion", v)}
                  options={[
                    {
                      value: "asalariado",
                      title: "Asalariado",
                      text: "Contrato laboral.",
                      icon: <Briefcase aria-hidden />,
                    },
                    {
                      value: "pensionado",
                      title: "Pensionado",
                      text: "Pensión.",
                      icon: <Armchair aria-hidden />,
                    },
                    {
                      value: "independiente",
                      title: "Independiente",
                      text: "Negocio propio.",
                      icon: <Store aria-hidden />,
                    },
                  ]}
                />
              </div>
              <div className={dosCols}>
                <Field label="Ingresos mensuales" error={ver("ingresos")}>
                  {(id) => (
                    <MoneyInput
                      id={id}
                      value={d.ingresos}
                      onChange={(n) => set("ingresos", n)}
                      invalid={bad("ingresos")}
                    />
                  )}
                </Field>
                <Field label="Ciudad donde trabajas">
                  {(id) => (
                    <Select
                      id={id}
                      value={d.ciudad}
                      onChange={(e) => set("ciudad", e.target.value)}
                    >
                      {ciudades.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <div className="flex flex-col gap-2.5">
                <b>¿Lo pides con alguien más?</b>
                <label className="flex cursor-pointer items-center gap-3">
                  <Checkbox
                    checked={d.segundo}
                    onCheckedChange={(v) => set("segundo", v === true)}
                    aria-label="Agregar segundo solicitante"
                  />
                  Agregar segundo solicitante
                </label>
                <span className="text-[14px] text-muted-foreground">
                  Si lo agregas, te pediremos sus datos después de enviar. Sus
                  ingresos suman a la consulta.
                </span>
              </div>
            </>
          )}

          {paso === 3 && (
            <>
              <div>
                <h2 className="text-[24px]">¿Qué crédito necesitas?</h2>
                <p className="mt-1 text-[14px]">
                  Puedes cambiar estos datos hasta enviar la solicitud.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Tipo de crédito">
                  {(id) => (
                    <Select
                      id={id}
                      value={d.tipoCredito}
                      onChange={(e) => set("tipoCredito", e.target.value)}
                    >
                      <option>Crédito de vivienda</option>
                      <option>Leasing habitacional</option>
                      <option>Libre inversión</option>
                    </Select>
                  )}
                </Field>
                <Field label="Tipo de vivienda">
                  {(id) => (
                    <Select
                      id={id}
                      value={d.vivienda}
                      onChange={(e) => set("vivienda", e.target.value)}
                    >
                      <option>Vivienda nueva</option>
                      <option>Vivienda usada</option>
                    </Select>
                  )}
                </Field>
                <Field label="Plazo">
                  {(id) => (
                    <Select
                      id={id}
                      value={d.plazo}
                      onChange={(e) => set("plazo", e.target.value)}
                    >
                      {plazos.map((p) => (
                        <option key={p} value={p}>
                          {p} años
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <div className={dosCols}>
                <Field label="Monto que necesitas" error={ver("monto")}>
                  {(id) => (
                    <MoneyInput
                      id={id}
                      value={d.monto}
                      onChange={(n) => set("monto", n)}
                      invalid={bad("monto")}
                    />
                  )}
                </Field>
                <Field label="Cuota inicial que tienes (opcional)">
                  {(id) => (
                    <MoneyInput
                      id={id}
                      value={d.cuota}
                      onChange={(n) => set("cuota", n)}
                    />
                  )}
                </Field>
              </div>
              <Field
                label="Entidad que prefieres (opcional)"
                hint="Es una guía: tu asesor te trae opciones de varias y tú eliges."
              >
                {(id) => (
                  <Select
                    id={id}
                    value={d.preferencia}
                    onChange={(e) => set("preferencia", e.target.value)}
                  >
                    <option value="">Sin preferencia</option>
                    {entidades.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </Select>
                )}
              </Field>
              {d.compra && (
                <section className="rounded-xl border border-border p-5">
                  <b className="text-lg">Para tu compra</b>
                  <Rows
                    items={[
                      ["Inmueble", d.compra.nombre],
                      ["Precio acordado", formatCOP(d.valor)],
                    ]}
                  />
                </section>
              )}
              {!d.compra && (
                <div className="flex flex-col gap-2.5">
                  <b>¿Ya sabes qué inmueble quieres comprar?</b>
                  <RadioTiles
                    label="Inmueble escogido"
                    value={d.conInmueble}
                    onChange={(v) => set("conInmueble", v)}
                    options={[
                      {
                        value: "si",
                        title: "Sí, ya lo escogí",
                        text: "Dinos cuánto vale.",
                        icon: <Home aria-hidden />,
                      },
                      {
                        value: "no",
                        title: "Todavía no",
                        text: "Sigo buscando.",
                        icon: <Search aria-hidden />,
                      },
                    ]}
                  />
                </div>
              )}
              {!d.compra && d.conInmueble === "si" && (
                <div className={dosCols}>
                  <Field label="Valor del inmueble" error={ver("valor")}>
                    {(id) => (
                      <MoneyInput
                        id={id}
                        value={d.valor}
                        onChange={(n) => set("valor", n)}
                        invalid={bad("valor")}
                      />
                    )}
                  </Field>
                </div>
              )}
            </>
          )}

          {paso === 4 && (
            <>
              <div>
                <h2 className="text-[24px]">Sube tus documentos</h2>
                <p className="mt-1 text-[14px]">
                  Se revisan solos al subirlos: que se lean bien, estén vigentes
                  y a tu nombre. PDF, JPG o PNG.
                </p>
              </div>
              <ul className="flex flex-col">
                {documentosCredito(d.ocupacion).map((t) => (
                  <DocumentoCredito
                    key={t}
                    nombre={t}
                    detalle={
                      t.startsWith("Certificado")
                        ? "Con fecha de este mes."
                        : t.startsWith("Extractos")
                          ? "Los 3 últimos, en un solo archivo."
                          : "Por ambos lados."
                    }
                    archivo={d.documentos[t]}
                    error={malos[t] || ver(t)}
                    rechazado={!!malos[t]}
                    onArchivo={(a) => subir(t, a)}
                  />
                ))}
                <DocumentoCredito
                  nombre="Declaración de renta (opcional)"
                  detalle="Si la presentas."
                  archivo={d.documentos[RENTA]}
                  error={malos[RENTA]}
                  rechazado={!!malos[RENTA]}
                  onArchivo={(a) => subir(RENTA, a)}
                />
              </ul>
              {Object.values(rechazos).some((n) => n >= 2) && (
                <div className="flex flex-col items-start gap-3">
                  <Banner tone="warn" title="Ya van 2 rechazos del documento">
                    Un asesor te ayuda a corregirlo. Tu solicitud se puede
                    guardar mientras tanto.
                  </Banner>
                  <ContactAdvisorButton detalle="Documentos de mi crédito" />
                </div>
              )}
            </>
          )}

          {paso === ULTIMO && (
            <>
              <div>
                <h2 className="text-[24px]">Revisa y envía</h2>
                <p className="mt-1 text-[14px]">
                  Si todo está bien, envía tu solicitud. Un asesor de Serrano la
                  gestiona con varias entidades y te responde por aquí.
                </p>
              </div>
              {resumen.map(([titulo, p, filas]) => (
                <section
                  key={titulo}
                  className="rounded-xl border border-border p-5"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <b className="text-lg">{titulo}</b>
                    <button
                      type="button"
                      onClick={() => ir(p)}
                      className="cursor-pointer font-semibold underline"
                    >
                      Editar
                    </button>
                  </div>
                  <Rows items={filas} />
                </section>
              ))}
              <label className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  checked={acepta}
                  onCheckedChange={(v) => setAcepta(v === true)}
                  aria-label="Autorizo la consulta y acepto los términos"
                  className="mt-0.5"
                />
                <span>
                  Autorizo a Serrano y a las entidades financieras a consultar
                  mi información, también en centrales de riesgo, para estudiar
                  el crédito, y acepto los{" "}
                  <a
                    href="/terminos-de-uso/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline"
                  >
                    términos de uso
                  </a>{" "}
                  y la{" "}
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
              {intento && !acepta && (
                <span
                  role="alert"
                  className="text-[14px] font-semibold text-destructive"
                >
                  Debes aceptar para enviar la solicitud.
                </span>
              )}
            </>
          )}

          {pie}
        </Card>

        <aside className="flex flex-col gap-4">
          <Note title="Consulta sin costo y sin compromiso">
            Tus datos y documentos se usan solo para estudiar tu crédito.
          </Note>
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
                  <span className="text-muted-foreground">
                    {k < paso
                      ? "✓ Listo"
                      : k === paso
                        ? "En curso"
                        : "Pendiente"}
                  </span>
                </li>
              ))}
            </ul>
            <span className="text-[14px] text-muted-foreground">
              Si te falta algo, guárdala: queda como borrador.
            </span>
          </Card>
        </aside>
      </div>
    </>
  )
}
