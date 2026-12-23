"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { Recaptcha } from "@/components/site/recaptcha"
import { buttonVariants } from "@/components/ui/button"
import { Field, Input, Label, PhoneInput, Select } from "@/components/ui/input"
import {
  buscarCuenta,
  campoRepetido,
  type Cuenta,
  CUENTAS_EJEMPLO,
  enviarCodigos,
  guardarCuenta,
} from "@/lib/identidad"
import { guardarNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

export type ModoAcceso = "registro" | "login"

/** Formulario de inicio de sesión y registro; vive dentro de la ventana modal (`AccessModal`). */
export function AccessForm({
  modo,
  onModo,
  volver,
  onListo,
  onVerificar,
}: {
  modo: ModoAcceso
  onModo: (m: ModoAcceso) => void
  volver: string | null
  onListo: () => void
  /** La cuenta todavía no está activa: sigue la verificación. */
  onVerificar: (cuenta: Cuenta) => void
}) {
  const router = useRouter()
  const setModo = onModo
  const [tipo, setTipo] = useState<"persona" | "constructora">("persona")
  const [persona, setPersona] = useState<"natural" | "juridica">("natural")
  const [tipoDoc, setTipoDoc] = useState("CC")
  const [verClave, setVerClave] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const onCaptcha = useCallback((t: string | null) => setCaptcha(t), [])
  const [errores, setErrores] = useState<Record<string, string>>({})
  /* Constructora y persona jurídica piden los datos de la empresa; la persona natural, los suyos. */
  const empresa =
    modo === "registro" && (tipo === "constructora" || persona === "juridica")

  function validar(d: FormData) {
    const val = (k: string) => String(d.get(k) ?? "").trim()
    const next: Record<string, string> = {}
    if (empresa) {
      if (val("razon").length < 3) next.razon = "Escribe la razón social."
      if (val("nit").replace(/\D/g, "").length !== 10)
        next.nit =
          "Escribe el NIT con el dígito de verificación, por ejemplo 900.123.456-7."
      if (val("representante").length < 3)
        next.representante = "Escribe el nombre del representante legal."
      if (val("documento").replace(/[\s.-]/g, "").length < 5)
        next.documento = "Escribe el número de documento del representante."
      if (val("celular").replace(/\D/g, "").length < 10)
        next.celular = "Escribe un celular con 10 dígitos."
    } else if (modo === "registro") {
      if (val("nombre").length < 3) next.nombre = "Escribe tu nombre completo."
      if (val("documento").replace(/[\s.-]/g, "").length < 5)
        next.documento = "Escribe tu número de documento."
      if (val("celular").replace(/\D/g, "").length < 10)
        next.celular = "Escribe tu celular con 10 dígitos."
    }
    if (!/^\S+@\S+\.\S+$/.test(val("correo")))
      next.correo = empresa
        ? "Escribe un correo válido, por ejemplo contacto@empresa.com."
        : "Escribe un correo válido, por ejemplo nombre@correo.com."
    if (val("clave").length < 8) next.clave = "Debe tener mínimo 8 caracteres."
    if (modo === "registro" && !d.get("terminos"))
      next.terminos = "Para continuar, acepta los términos."
    if (modo === "registro" && !d.get("biometricos"))
      next.biometricos = "Sin esta autorización no podemos validar tu identidad."
    if (modo === "registro" && !captcha)
      next.captcha = "Confirma que no eres un robot."
    return next
  }

  /* El dato errado avisa bajo el campo mientras se escribe. */
  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const { name, value } = e.target as HTMLInputElement
    if (!name || (!value && !errores[name])) return
    const next = validar(new FormData(e.currentTarget))
    setErrores((previos) => ({ ...previos, [name]: next[name] }))
  }

  function entrar(correo: string) {
    const cuenta = buscarCuenta(correo)
    if (cuenta && cuenta.estado !== "activa") {
      /* Retoma la verificación donde quedó. */
      onVerificar(
        cuenta.contactoVerificado || cuenta.estado === "revision"
          ? cuenta
          : (enviarCodigos(cuenta) ?? cuenta)
      )
      return
    }
    guardarNombre((cuenta?.nombre ?? correo.split("@")[0]).split(" ")[0], cuenta?.tipo, correo)
    /* Va al inicio de la plataforma, salvo que estuviera a mitad de algo (visita, crédito o seguro). Solo rutas del propio sitio. */
    onListo()
    router.push(
      volver && volver.startsWith("/") && !volver.startsWith("//")
        ? volver
        : "/plataforma"
    )
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const val = (k: string) => String(d.get(k) ?? "").trim()
    const next = validar(d)
    setErrores(next)
    if (Object.keys(next).length) return
    const correo = val("correo").toLowerCase()

    if (modo === "login") return entrar(correo)

    const datos = {
      correo,
      celular: val("celular"),
      documento: empresa ? val("nit") : val("documento"),
    }
    const repetido = campoRepetido(datos)
    if (repetido) {
      const campo = repetido === "documento" && empresa ? "nit" : repetido
      setErrores({
        [campo]: "Ya hay una cuenta con este dato. Inicia sesión o recupera tu contraseña.",
      })
      return
    }
    const cuenta: Cuenta = {
      ...datos,
      nombre: empresa ? val("representante") : val("nombre"),
      tipo: tipo === "constructora" ? "constructora" : "propietario",
      empresa,
      estado: "pendiente",
      contactoVerificado: false,
      intentos: 0,
      envios: [],
    }
    onVerificar(enviarCodigos(guardarCuenta(cuenta)) ?? cuenta)
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Cuenta"
        className="grid grid-cols-2 border-b-2 border-border"
      >
        {(
          [
            ["login", "Iniciar sesión"],
            ["registro", "Crear cuenta"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={modo === m}
            onClick={() => {
              setModo(m)
              setErrores({})
            }}
            className={cn(
              "-mb-0.5 cursor-pointer border-b-4 border-transparent py-3 font-semibold text-muted-foreground transition-colors hover:text-foreground",
              modo === m && "border-primary text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {modo === "login" && <CuentasPrueba onEntrar={entrar} />}

      <form
        onSubmit={onSubmit}
        onInput={onInput}
        noValidate
        className="flex flex-col gap-5"
      >
        {modo === "registro" && (
          <>
            <Field>
              <Label htmlFor="tipo">Tipo de cuenta</Label>
              <Select
                id="tipo"
                name="tipo"
                value={tipo}
                onChange={(e) => {
                  setTipo(e.target.value as "persona" | "constructora")
                  setErrores({})
                }}
              >
                <option value="persona">Propietario</option>
                <option value="constructora">Constructora</option>
              </Select>
              <span className="text-muted-foreground">
                {tipo === "constructora"
                  ? "Para publicar y vender los proyectos de tu constructora."
                  : "Para comprar o vender por tu cuenta."}
              </span>
            </Field>
            {tipo === "persona" && (
              <Field>
                <Label htmlFor="persona">Tipo de persona</Label>
                <Select
                  id="persona"
                  name="persona"
                  value={persona}
                  onChange={(e) => {
                    setPersona(e.target.value as "natural" | "juridica")
                    setErrores({})
                  }}
                >
                  <option value="natural">Persona natural</option>
                  <option value="juridica">Persona jurídica</option>
                </Select>
                <span className="text-muted-foreground">
                  {persona === "juridica"
                    ? "Para comprar o vender a nombre de tu empresa."
                    : "Para comprar o vender a nombre propio."}
                </span>
              </Field>
            )}
          </>
        )}
        {empresa ? (
          <>
            <Campo
              id="razon"
              label="Razón social"
              ayuda="Como aparece en el certificado de la Cámara de Comercio."
              error={errores.razon}
              autoComplete="organization"
            />
            <Campo
              id="nit"
              label="NIT"
              ayuda="Con el dígito de verificación, por ejemplo 900.123.456-7."
              error={errores.nit}
              inputMode="numeric"
              autoComplete="off"
            />
            <Campo
              id="representante"
              label="Nombre del representante legal"
              error={errores.representante}
              autoComplete="name"
            />
            <Field>
              <Label htmlFor="documento">
                Documento del representante legal
              </Label>
              <div className="grid grid-cols-[130px_minmax(0,1fr)] gap-3">
                <Select
                  name="tipo-documento"
                  aria-label="Tipo de documento"
                  value={tipoDoc}
                  onChange={(e) => setTipoDoc(e.target.value)}
                >
                  <option value="CC">C.C.</option>
                  <option value="CE">C.E.</option>
                  <option value="PA">Pasaporte</option>
                </Select>
                <Input
                  id="documento"
                  name="documento"
                  aria-label="Número de documento"
                  aria-invalid={!!errores.documento}
                  aria-describedby={
                    errores.documento ? "documento-error" : undefined
                  }
                  inputMode={tipoDoc === "PA" ? "text" : "numeric"}
                  autoComplete="off"
                />
              </div>
              {errores.documento && (
                <p
                  id="documento-error"
                  role="alert"
                  className="text-destructive"
                >
                  {errores.documento}
                </p>
              )}
            </Field>
          </>
        ) : (
          modo === "registro" && (
            <>
              <Campo
                id="nombre"
                label="Nombre completo"
                ayuda="Como aparece en tu documento."
                error={errores.nombre}
                autoComplete="name"
              />
              <Field>
                <Label htmlFor="documento">Documento de identidad</Label>
                <div className="grid grid-cols-[130px_minmax(0,1fr)] gap-3">
                  <Select
                    name="tipo-documento"
                    aria-label="Tipo de documento"
                    value={tipoDoc}
                    onChange={(e) => setTipoDoc(e.target.value)}
                  >
                    <option value="CC">C.C.</option>
                    <option value="CE">C.E.</option>
                    <option value="PA">Pasaporte</option>
                  </Select>
                  <Input
                    id="documento"
                    name="documento"
                    aria-label="Número de documento"
                    aria-invalid={!!errores.documento}
                    aria-describedby={
                      errores.documento ? "documento-error" : undefined
                    }
                    inputMode={tipoDoc === "PA" ? "text" : "numeric"}
                    autoComplete="off"
                  />
                </div>
                {errores.documento && (
                  <p id="documento-error" role="alert" className="text-destructive">
                    {errores.documento}
                  </p>
                )}
              </Field>
            </>
          )
        )}
        <Campo
          id="correo"
          label={
            empresa ? "Correo electrónico de la empresa" : "Correo electrónico"
          }
          ayuda={
            modo === "registro"
              ? "Te enviaremos las confirmaciones aquí."
              : undefined
          }
          type="email"
          error={errores.correo}
          autoComplete="email"
        />
        {modo === "registro" && (
          <Campo
            id="celular"
            label={empresa ? "Celular de contacto" : "Celular"}
            ayuda={
              empresa
                ? "Para avisar de visitas y ofertas."
                : "Para avisarte de visitas y ofertas."
            }
            type="tel"
            error={errores.celular}
            autoComplete="tel-national"
          />
        )}
        <Campo
          id="clave"
          label="Contraseña"
          ayuda={
            modo === "registro"
              ? "Mínimo 8 caracteres. Puedes mostrarla mientras escribes."
              : undefined
          }
          type={verClave ? "text" : "password"}
          error={errores.clave}
          autoComplete={
            modo === "registro" ? "new-password" : "current-password"
          }
        />
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={verClave}
            onChange={(e) => setVerClave(e.target.checked)}
            className="size-5 cursor-pointer accent-primary"
          />
          Mostrar contraseña
        </label>

        {modo === "registro" ? (
          <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="terminos"
                aria-invalid={!!errores.terminos}
                className="mt-0.5 size-5 flex-none cursor-pointer accent-primary"
              />
              <span>
                Acepto los{" "}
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
            {errores.terminos && (
              <p role="alert" className="text-destructive">
                {errores.terminos}
              </p>
            )}
            <label className="mt-2 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="biometricos"
                aria-invalid={!!errores.biometricos}
                className="mt-0.5 size-5 flex-none cursor-pointer accent-primary"
              />
              <span>
                Autorizo el uso de mis datos biométricos (foto y rostro) para
                validar mi identidad.
              </span>
            </label>
            {errores.biometricos && (
              <p role="alert" className="text-destructive">
                {errores.biometricos}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="recordar"
                className="size-5 cursor-pointer accent-primary"
              />
              Mantener mi sesión iniciada
            </label>
            <Link href="/recuperar" className="font-semibold underline">
              Olvidé mi contraseña
            </Link>
          </div>
        )}

        {modo === "registro" && (
          <Recaptcha onChange={onCaptcha} error={errores.captcha} />
        )}

        <button
          type="submit"
          className={cn(buttonVariants({ size: "lg" }), "cursor-pointer")}
        >
          {modo === "registro" ? "Crear mi cuenta" : "Iniciar sesión"}
        </button>
        <p className="text-muted-foreground">
          {modo === "login"
            ? "¿Aún no tienes cuenta?"
            : empresa
              ? "Después verificaremos al representante legal y el certificado de Cámara de Comercio."
              : "Después verificaremos tu correo, tu celular y tu identidad."}{" "}
          {modo === "login" && (
            <button
              type="button"
              onClick={() => setModo("registro")}
              className="cursor-pointer font-semibold text-foreground underline"
            >
              Crear cuenta
            </button>
          )}
        </p>
      </form>
    </div>
  )
}

function CampoInput(props: React.ComponentProps<"input">) {
  return props.type === "tel" ? <PhoneInput {...props} /> : <Input {...props} />
}

/** Solo para la demostración: entrar con una cuenta de ejemplo. Se quita cuando exista el inicio de sesión real. */
function CuentasPrueba({ onEntrar }: { onEntrar: (correo: string) => void }) {
  return (
    <section
      aria-label="Cuentas de prueba"
      className="flex flex-col gap-3 rounded-lg bg-accent px-4 py-3"
    >
      <p>
        <b>Modo de prueba.</b> Entra con una cuenta de ejemplo, sin contraseña.
      </p>
      <ul className="flex flex-col gap-3">
        {CUENTAS_EJEMPLO.map((c) => {
          const tipo = c.tipo === "constructora" ? "Constructora" : "Propietario"
          return (
            <li
              key={c.correo}
              className="flex items-center justify-between gap-3"
            >
              <span className="min-w-0">
                <b className="block">{tipo}</b>
                <span className="block text-sm break-words text-muted-foreground">
                  {c.correo}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Entrar como ${tipo.toLowerCase()}`}
                onClick={() => onEntrar(c.correo)}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "flex-none cursor-pointer max-sm:w-auto"
                )}
              >
                Entrar
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Campo({
  id,
  label,
  ayuda,
  error,
  ...props
}: {
  id: string
  label: string
  ayuda?: string
  error?: string
} & React.ComponentProps<"input">) {
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      {ayuda && (
        <span id={`${id}-ayuda`} className="text-muted-foreground">
          {ayuda}
        </span>
      )}
      <CampoInput
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={
          [ayuda ? `${id}-ayuda` : "", error ? `${id}-error` : ""]
            .filter(Boolean)
            .join(" ") || undefined
        }
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </Field>
  )
}
