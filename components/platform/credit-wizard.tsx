"use client"

import Link from "@/components/site/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState, useSyncExternalStore } from "react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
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
import { DocumentoCredito } from "@/components/platform/documento-credito"
import {
  Ayuda,
  Datos as Lista,
  g2,
  g3,
  Resumen,
  Seccion,
  Segmentado,
  Valor,
} from "@/components/platform/formulario"
import {
  BackLink,
  Banner,
  Note,
  PageHead,
  ResultCard,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Pasos } from "@/components/platform/pasos"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/input"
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
const titulos = [
  [
    "Cuéntanos quién eres",
    "Escríbelo como aparece en tu documento de identidad.",
  ],
  [
    "¿Cómo te contactamos?",
    "Te avisamos aquí y por correo cuando haya novedades de tu solicitud.",
  ],
  [
    "Cuéntanos de tus ingresos",
    "Con esto la entidad financiera calcula cuánto puedes pedir.",
  ],
  [
    "¿Qué crédito necesitas?",
    "Puedes cambiar estos datos hasta enviar la solicitud.",
  ],
  [
    "Sube tus documentos",
    "Se revisan solos al subirlos: que se lean bien, estén vigentes y a tu nombre. PDF, JPG o PNG.",
  ],
  [
    "Revisa y envía",
    "Un asesor de Serrano la gestiona con varias entidades y te responde por aquí.",
  ],
]
const entidades = ["Bancolombia", "Davivienda", "Banco de Bogotá"]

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

const ocupaciones = {
  asalariado: ["Asalariado", "Trabajas con contrato laboral."],
  pensionado: ["Pensionado", "Recibes una pensión."],
  independiente: [
    "Independiente",
    "Tienes un negocio propio o prestas servicios.",
  ],
} as const
const YA = "Sí, ya lo escogí"
const NO = "Todavía no"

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

/* Datos de ejemplo de la demostración: el formulario llega lleno para revisarlo sin escribir. */
const inicial: Datos = {
  nombres: "Camila Andrea",
  apellidos: "Rodríguez Pardo",
  dia: "14",
  mes: "Marzo",
  anio: "1989",
  tipoDoc: "Cédula de ciudadanía",
  doc: "1098765432",
  doc2: "1098765432",
  genero: "",
  ind: "+57",
  celular: "300 123 4567",
  celular2: "300 123 4567",
  correo: "camila.rodriguez@correo.com",
  correo2: "camila.rodriguez@correo.com",
  ocupacion: "asalariado",
  ingresos: 9_500_000,
  ciudad: "Bucaramanga",
  segundo: false,
  tipoCredito: "Crédito de vivienda",
  vivienda: "Vivienda usada",
  plazo: "20",
  monto: 245_000_000,
  cuota: 105_000_000,
  conInmueble: "si",
  valor: 350_000_000,
  preferencia: "",
  /* Los tres certificados, para poder cambiar la ocupación sin subir nada. */
  documentos: {
    "Cédula de ciudadanía": "cedula.pdf",
    "Certificado laboral": "certificado-laboral.pdf",
    "Certificado de pensión": "certificado-pension.pdf",
    "Certificado de ingresos": "certificado-ingresos.pdf",
    "Extractos de 3 meses": "extractos.pdf",
  },
}

const soloDigitos = (s: string) => s.replace(/\D/g, "")

/** Lo que falta en el paso: la clave es el id del campo. */
function errores(d: Datos, paso: number, acepta: boolean): ErroresCampos {
  const e: ErroresCampos = {}
  if (paso === 0) {
    if (!d.nombres.trim())
      e["cr-nombres"] = pedir(d.nombres, "Escribe tus nombres.")
    if (!d.apellidos.trim())
      e["cr-apellidos"] = pedir(d.apellidos, "Escribe tus apellidos.")
    if (!d.dia || !d.mes || !d.anio)
      e["cr-nacimiento"] = pedir("", "Elige día, mes y año.")
    else if (anioActual - Number(d.anio) >= 75)
      e["cr-nacimiento"] = "Para este crédito debes tener menos de 75 años."
    const n = soloDigitos(d.doc)
    if (n.length < 5 || n.length > 12)
      e["cr-doc"] = pedir(d.doc, "Escribe un número de 5 a 12 dígitos.")
    if (d.doc2 !== d.doc || !d.doc2)
      e["cr-doc2"] = d.doc2
        ? "Los números no coinciden."
        : pedir("", "Escribe el número otra vez.")
  }
  if (paso === 1) {
    if (soloDigitos(d.celular).length !== 10)
      e["cr-celular"] = pedir(d.celular, "Escribe un celular de 10 dígitos.")
    if (soloDigitos(d.celular2) !== soloDigitos(d.celular) || !d.celular2)
      e["cr-celular2"] = d.celular2
        ? "Los números no coinciden."
        : pedir("", "Escribe el celular otra vez.")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo))
      e["cr-correo"] = pedir(d.correo, "Escribe un correo válido.")
    if (
      d.correo2.trim().toLowerCase() !== d.correo.trim().toLowerCase() ||
      !d.correo2
    )
      e["cr-correo2"] = d.correo2
        ? "Los correos no coinciden."
        : pedir("", "Escribe el correo otra vez.")
  }
  if (paso === 2 && d.ingresos <= 0)
    e["cr-ingresos"] = pedir("", "Escribe tus ingresos mensuales.")
  if (paso === 3) {
    if (d.monto <= 0) e["cr-monto"] = pedir("", "Escribe cuánto necesitas.")
    if (d.conInmueble === "si" || d.compra) {
      if (d.valor <= 0)
        e["cr-valor"] = pedir("", "Escribe el valor del inmueble.")
      else if (d.monto > d.valor)
        e["cr-monto"] = "No puede ser más que el valor del inmueble."
    }
  }
  if (paso === 4)
    for (const t of documentosCredito(d.ocupacion))
      if (!d.documentos[t]) e[t] = "Falta este documento."
  if (paso === ULTIMO && !acepta)
    e["cr-acepta"] = "Debes aceptar para enviar la solicitud."
  return e
}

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
  const [acepta, setAcepta] = useState(false)
  const [enviada, setEnviada] = useState<string | null>(null)
  /* Documentos que la revisión no aceptó, y cuántas veces. */
  const [malos, setMalos] = useState<Record<string, string>>({})
  const [rechazos, setRechazos] = useState<Record<string, number>>({})
  const deCompra = useCreditoCompra(d.compra?.id ?? "")
  const set = <K extends keyof Datos>(k: K, v: Datos[K]) =>
    setD((x) => ({ ...x, [k]: v }))

  const pendientes = errores(d, paso, acepta)
  const { errores: err, marcar, limpiar } = useMarcas(pendientes)

  function subir(nombre: string, archivo: string) {
    const problema = revisarDocumento(archivo)
    const documentos = { ...d.documentos }
    delete documentos[nombre]
    if (!problema) documentos[nombre] = archivo
    set("documentos", documentos)
    setMalos((x) => ({ ...x, [nombre]: problema ?? "" }))
    if (problema) setRechazos((x) => ({ ...x, [nombre]: (x[nombre] ?? 0) + 1 }))
  }
  function ir(p: number) {
    setPaso(p)
    limpiar()
    window.scrollTo({ top: 0 })
  }
  function siguiente() {
    if (Object.keys(pendientes).length) return marcar()
    ir(paso + 1)
  }
  function enviar() {
    if (Object.keys(pendientes).length) return marcar()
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
          <h3 className="text-lg">Qué sigue</h3>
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
            variant: "ghost",
          })}
        >
          Cancelar
        </Link>
      ) : (
        <Button variant="ghost" onClick={() => ir(paso - 1)}>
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

  const obligatorios = documentosCredito(d.ocupacion)
  const resumen: [string, number, [string, string][]][] = [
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
        ["Ocupación", ocupaciones[d.ocupacion][0]],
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
                <Seccion titulo="Datos personales">
                  <div className={g2}>
                    <Campo id="cr-nombres" label="Nombres">
                      <Input
                        id="cr-nombres"
                        value={d.nombres}
                        onChange={(e) => set("nombres", e.target.value)}
                      />
                    </Campo>
                    <Campo id="cr-apellidos" label="Apellidos">
                      <Input
                        id="cr-apellidos"
                        value={d.apellidos}
                        onChange={(e) => set("apellidos", e.target.value)}
                      />
                    </Campo>
                    <FechaNacimiento
                      id="cr-nacimiento"
                      value={d}
                      onChange={(f) => setD((x) => ({ ...x, ...f }))}
                    />
                    <Campo id="cr-genero" label="Género" opcional>
                      <Select
                        id="cr-genero"
                        value={d.genero}
                        onChange={(e) => set("genero", e.target.value)}
                      >
                        <option value="">Prefiero no decirlo</option>
                        <option>Femenino</option>
                        <option>Masculino</option>
                        <option>Otro</option>
                      </Select>
                    </Campo>
                  </div>
                </Seccion>
                <Seccion titulo="Documento de identidad">
                  <div className={g3}>
                    <Campo id="cr-tipo-doc" label="Tipo de documento">
                      <Select
                        id="cr-tipo-doc"
                        value={d.tipoDoc}
                        onChange={(e) => set("tipoDoc", e.target.value)}
                      >
                        <option>Cédula de ciudadanía</option>
                        <option>Cédula de extranjería</option>
                        <option>Pasaporte</option>
                      </Select>
                    </Campo>
                    <Campo id="cr-doc" label="Número de documento">
                      <Input
                        id="cr-doc"
                        inputMode="numeric"
                        value={d.doc}
                        onChange={(e) =>
                          set("doc", soloDigitos(e.target.value))
                        }
                      />
                    </Campo>
                    <Campo id="cr-doc2" label="Confirma el número">
                      <Input
                        id="cr-doc2"
                        inputMode="numeric"
                        value={d.doc2}
                        onChange={(e) =>
                          set("doc2", soloDigitos(e.target.value))
                        }
                      />
                    </Campo>
                  </div>
                </Seccion>
              </>
            )}

            {paso === 1 && (
              <Seccion titulo="Celular y correo">
                <div className={g2}>
                  <Campo id="cr-celular" label="Celular">
                    <PhoneInput
                      id="cr-celular"
                      name="celular"
                      codigo={d.ind}
                      onCodigoChange={(c) => set("ind", c)}
                      placeholder="300 123 4567"
                      value={d.celular}
                      onChange={(e) => set("celular", e.target.value)}
                    />
                  </Campo>
                  <Campo id="cr-celular2" label="Confirma el celular">
                    <PhoneInput
                      key={d.ind}
                      id="cr-celular2"
                      name="celular2"
                      codigo={d.ind}
                      onCodigoChange={(c) => set("ind", c)}
                      placeholder="Escríbelo otra vez"
                      value={d.celular2}
                      onChange={(e) => set("celular2", e.target.value)}
                    />
                  </Campo>
                  <Campo id="cr-correo" label="Correo electrónico">
                    <Input
                      id="cr-correo"
                      type="email"
                      value={d.correo}
                      onChange={(e) => set("correo", e.target.value)}
                    />
                  </Campo>
                  <Campo id="cr-correo2" label="Confirma el correo">
                    <Input
                      id="cr-correo2"
                      type="email"
                      placeholder="Escríbelo otra vez"
                      value={d.correo2}
                      onChange={(e) => set("correo2", e.target.value)}
                    />
                  </Campo>
                </div>
                <Ayuda>
                  Usamos el celular solo para validar tu identidad y avisarte de
                  tu solicitud.
                </Ayuda>
              </Seccion>
            )}

            {paso === 2 && (
              <>
                <Seccion titulo="Tus ingresos">
                  <Field>
                    <Label>¿Cómo los recibes?</Label>
                    <Segmentado
                      label="Ocupación"
                      value={ocupaciones[d.ocupacion][0]}
                      onChange={(l) =>
                        set(
                          "ocupacion",
                          (
                            Object.keys(ocupaciones) as Datos["ocupacion"][]
                          ).find((k) => ocupaciones[k][0] === l)!
                        )
                      }
                      options={Object.values(ocupaciones).map(([l]) => l)}
                    />
                    <Ayuda>{ocupaciones[d.ocupacion][1]}</Ayuda>
                  </Field>
                  <div className={g2}>
                    <Campo id="cr-ingresos" label="Ingresos mensuales">
                      <MoneyInput
                        id="cr-ingresos"
                        value={d.ingresos}
                        onChange={(n) => set("ingresos", n)}
                      />
                    </Campo>
                    <Campo id="cr-ciudad" label="Ciudad donde trabajas">
                      <Select
                        id="cr-ciudad"
                        value={d.ciudad}
                        onChange={(e) => set("ciudad", e.target.value)}
                      >
                        {ciudades.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </Select>
                    </Campo>
                  </div>
                </Seccion>
                <Seccion titulo="¿Lo pides con alguien más?">
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <Checkbox
                      checked={d.segundo}
                      onCheckedChange={(v) => set("segundo", v === true)}
                      aria-label="Agregar segundo solicitante"
                    />
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium">
                        Agregar segundo solicitante
                      </span>
                      <Ayuda>
                        Te pediremos sus datos después de enviar. Sus ingresos
                        suman a la consulta.
                      </Ayuda>
                    </span>
                  </label>
                </Seccion>
              </>
            )}

            {paso === 3 && (
              <>
                <Seccion titulo="Tu crédito">
                  <div className={g3}>
                    <Campo id="cr-tipo" label="Tipo de crédito">
                      <Select
                        id="cr-tipo"
                        value={d.tipoCredito}
                        onChange={(e) => set("tipoCredito", e.target.value)}
                      >
                        <option>Crédito de vivienda</option>
                        <option>Leasing habitacional</option>
                        <option>Libre inversión</option>
                      </Select>
                    </Campo>
                    <Campo id="cr-vivienda" label="Tipo de vivienda">
                      <Select
                        id="cr-vivienda"
                        value={d.vivienda}
                        onChange={(e) => set("vivienda", e.target.value)}
                      >
                        <option>Vivienda nueva</option>
                        <option>Vivienda usada</option>
                      </Select>
                    </Campo>
                    <Campo id="cr-plazo" label="Plazo">
                      <Select
                        id="cr-plazo"
                        value={d.plazo}
                        onChange={(e) => set("plazo", e.target.value)}
                      >
                        {plazos.map((p) => (
                          <option key={p} value={p}>
                            {p} años
                          </option>
                        ))}
                      </Select>
                    </Campo>
                    <Campo id="cr-monto" label="Monto que necesitas">
                      <MoneyInput
                        id="cr-monto"
                        value={d.monto}
                        onChange={(n) => set("monto", n)}
                      />
                    </Campo>
                    <Campo id="cr-cuota" label="Cuota inicial" opcional>
                      <MoneyInput
                        id="cr-cuota"
                        value={d.cuota}
                        onChange={(n) => set("cuota", n)}
                      />
                    </Campo>
                    <Campo
                      id="cr-entidad"
                      label="Entidad que prefieres"
                      opcional
                    >
                      <Select
                        id="cr-entidad"
                        value={d.preferencia}
                        onChange={(e) => set("preferencia", e.target.value)}
                      >
                        <option value="">Sin preferencia</option>
                        {entidades.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </Select>
                    </Campo>
                  </div>
                  <Ayuda>
                    La entidad es una guía: tu asesor te trae opciones de varias
                    y tú eliges.
                  </Ayuda>
                </Seccion>
                {d.compra ? (
                  <Seccion titulo="Para tu compra">
                    <div className={g2}>
                      <Campo id="cr-compra" label="Inmueble">
                        <Valor id="cr-compra">{d.compra.nombre}</Valor>
                      </Campo>
                      <Campo id="cr-valor" label="Precio acordado">
                        <Valor id="cr-valor">{formatCOP(d.valor)}</Valor>
                      </Campo>
                    </div>
                  </Seccion>
                ) : (
                  <Seccion titulo="Inmueble">
                    <div className={g2}>
                      <Field>
                        <Label>¿Ya sabes cuál quieres comprar?</Label>
                        <Segmentado
                          label="Inmueble escogido"
                          value={d.conInmueble === "si" ? YA : NO}
                          onChange={(l) =>
                            set("conInmueble", l === YA ? "si" : "no")
                          }
                          options={[YA, NO]}
                        />
                      </Field>
                      {d.conInmueble === "si" && (
                        <Campo id="cr-valor" label="Valor del inmueble">
                          <MoneyInput
                            id="cr-valor"
                            value={d.valor}
                            onChange={(n) => set("valor", n)}
                          />
                        </Campo>
                      )}
                    </div>
                  </Seccion>
                )}
              </>
            )}

            {paso === 4 && (
              <>
                <ul className="flex flex-col border-t border-border pt-5">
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
                      error={malos[t] || err[t]}
                      rechazado={!!malos[t]}
                      campo={t in err ? t : undefined}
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
                <div className="flex flex-col gap-3">
                  {resumen.map(([titulo, p, filas]) => (
                    <Resumen key={titulo} titulo={titulo} paso={p} ir={ir}>
                      <Lista items={filas} />
                    </Resumen>
                  ))}
                </div>
                <Field campo="cr-acepta">
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <Checkbox
                      checked={acepta}
                      onCheckedChange={(v) => setAcepta(v === true)}
                      aria-label="Autorizo la consulta y acepto los términos"
                    />
                    <span>
                      Autorizo a Serrano y a las entidades financieras a
                      consultar mi información, también en centrales de riesgo,
                      para estudiar el crédito, y acepto los{" "}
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
                </Field>
              </>
            )}
          </ErroresDeCampos>

          {paso < ULTIMO && (
            <AvisoErrores errores={err} documentos={paso === 4} />
          )}
          {pie}
        </Card>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Card className="gap-1 p-4">
            <h3 className="text-lg">Tu solicitud</h3>
            <Rows
              items={[
                ["Tipo", d.tipoCredito],
                ["Monto", d.monto ? formatCOP(d.monto) : "—"],
                ["Plazo", `${d.plazo} años`],
                ["Cuota inicial", d.cuota ? formatCOP(d.cuota) : "—"],
                [
                  "Documentos",
                  `${obligatorios.filter((t) => d.documentos[t]).length} de ${obligatorios.length}`,
                ],
              ]}
            />
            <Ayuda>Si te falta algo, guárdala: queda como borrador.</Ayuda>
          </Card>
          <Note title="Consulta sin costo y sin compromiso">
            Tus datos y documentos se usan solo para estudiar tu crédito.
          </Note>
        </aside>
      </div>
    </>
  )
}
