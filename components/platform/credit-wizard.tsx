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
import { useRouter } from "next/navigation"
import { useState } from "react"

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
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input, PhoneInput, Select } from "@/components/ui/input"
import {
  borrarBorrador,
  guardarBorrador,
  guardarSolicitud,
  useBorrador,
  numeroSolicitud,
  type SolicitudCredito,
} from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
import { useNombre } from "@/lib/session"

const pasos = ["Tus datos", "Contacto", "Ingresos", "Tu crédito", "Revisión"]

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
    if (d.conInmueble === "si") {
      if (d.valor <= 0) e.valor = "Escribe el valor del inmueble."
      else if (d.monto > d.valor)
        e.monto = "No puede ser más que el valor del inmueble."
    }
  }
  return e
}

const dosCols =
  "grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc(50%_-_10px))),1fr))]"

/** Solicitud de crédito: si había un borrador guardado, continúa donde quedó. */
export function CreditWizard() {
  const borrador = useBorrador()
  return (
    <Asistente
      key={borrador ? "borrador" : "nueva"}
      comienzo={
        borrador ? { d: borrador.d as Datos, paso: borrador.paso } : undefined
      }
    />
  )
}

function Asistente({ comienzo }: { comienzo?: { d: Datos; paso: number } }) {
  const nombre = useNombre()
  const router = useRouter()
  const [paso, setPaso] = useState(comienzo?.paso ?? 0)
  const [d, setD] = useState<Datos>(comienzo?.d ?? inicial)
  const [intento, setIntento] = useState(false)
  const [acepta, setAcepta] = useState(false)
  const [enviada, setEnviada] = useState<string | null>(null)
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) =>
    setD((x) => ({ ...x, [k]: v }))

  const err = errores(d, paso)
  const ver = (k: string) => (intento ? err[k] : undefined)
  const bad = (k: string) => (intento && err[k] ? true : undefined)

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
      detalle:
        d.conInmueble === "si"
          ? "Inmueble escogido · enviada hoy"
          : "Sin inmueble escogido · enviada hoy",
      monto: d.monto,
      plazo: Number(d.plazo),
      estado: "estudio",
      etapa: 2,
      enviada: "hoy",
      nueva: true,
    }
    guardarSolicitud(s)
    borrarBorrador()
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
              <Link href="/plataforma/creditos" className={buttonVariants()}>
                Ver mis solicitudes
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
          {nombre ? `${nombre.split(" ")[0]}, un` : "Un"} asesor de Serrano la
          está revisando. Te respondemos por aquí y por correo en máximo 2 días
          hábiles.
        </ResultCard>
        <Card className="gap-4">
          <h3 className="text-2xl">Qué sigue</h3>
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
                title: "Respuesta de viabilidad",
                text: "Te avisamos por aquí y por correo",
              },
              {
                state: "todo",
                title: "Documentos para el estudio final",
                text: "Los subes desde tu cuenta",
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
          href="/plataforma/creditos"
          className={buttonVariants({
            variant: paso < 4 ? "ghost" : "outline",
          })}
        >
          Cancelar
        </Link>
      ) : (
        <Button
          variant={paso < 4 ? "ghost" : "outline"}
          onClick={() => ir(paso - 1)}
        >
          ← Atrás
        </Button>
      )}
      {paso < 4 ? (
        <div className="flex gap-3 max-sm:flex-col-reverse">
          <Button
            variant="outline"
            onClick={() => {
              guardarBorrador({ d, paso })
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
          d.conInmueble === "si"
            ? `Valor ${formatCOP(d.valor)}`
            : "Todavía no escogido",
        ],
      ],
    ],
  ]

  return (
    <>
      <PageHead
        title="Solicitud de crédito"
        subtitle={`Paso ${paso + 1} de 5 · se guarda automáticamente`}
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
              {d.conInmueble === "si" && (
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
                <h2 className="text-[24px]">Revisa y envía</h2>
                <p className="mt-1 text-[14px]">
                  Si todo está bien, envía tu solicitud. Un asesor de Serrano la
                  revisa y te responde por aquí.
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
                  mi información para estudiar el crédito, y acepto los{" "}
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
            Tus datos se usan solo para estudiar tu crédito. No afecta tu
            historial.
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
              Se guarda solo cada vez que continúas.
            </span>
          </Card>
        </aside>
      </div>
    </>
  )
}
