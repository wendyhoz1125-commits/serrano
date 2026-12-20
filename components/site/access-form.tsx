"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { Recaptcha } from "@/components/site/recaptcha"
import { buttonVariants } from "@/components/ui/button"
import { Field, Input, Label, PhoneInput, Select } from "@/components/ui/input"
import { guardarNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

export type ModoAcceso = "registro" | "login"

/** Formulario de inicio de sesión y registro; vive dentro de la ventana modal (`AccessModal`). */
export function AccessForm({
  modo,
  onModo,
  volver,
  onListo,
}: {
  modo: ModoAcceso
  onModo: (m: ModoAcceso) => void
  volver: string | null
  onListo: () => void
}) {
  const router = useRouter()
  const setModo = onModo
  const [tipo, setTipo] = useState<"persona" | "inmobiliaria">("persona")
  const [persona, setPersona] = useState<"natural" | "juridica">("natural")
  const [tipoDoc, setTipoDoc] = useState("CC")
  const [verClave, setVerClave] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const onCaptcha = useCallback((t: string | null) => setCaptcha(t), [])
  const [errores, setErrores] = useState<Record<string, string>>({})
  /* Inmobiliaria y persona jurídica piden los datos de la empresa; la persona natural, los suyos. */
  const empresa =
    modo === "registro" && (tipo === "inmobiliaria" || persona === "juridica")

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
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
      if (val("telefono").replace(/\D/g, "").length < 7)
        next.telefono = "Escribe un teléfono de contacto."
    } else if (modo === "registro") {
      if (val("nombre").length < 3) next.nombre = "Escribe tu nombre completo."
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
    if (modo === "registro" && !captcha)
      next.captcha = "Confirma que no eres un robot."
    setErrores(next)
    if (Object.keys(next).length) return
    const nombre =
      modo === "login"
        ? val("correo").split("@")[0]
        : empresa
          ? val("representante")
          : val("nombre")
    guardarNombre(
      nombre.split(" ")[0],
      modo === "registro"
        ? empresa
          ? "inmobiliaria"
          : "propietario"
        : undefined
    )
    /* Si venía de la plataforma, vuelve a donde estaba (solo rutas del propio sitio). */
    onListo()
    router.push(
      volver && volver.startsWith("/") && !volver.startsWith("//")
        ? volver
        : "/plataforma"
    )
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

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {modo === "registro" && (
          <>
            <Field>
              <Label htmlFor="tipo">Tipo de cuenta</Label>
              <Select
                id="tipo"
                name="tipo"
                value={tipo}
                onChange={(e) => {
                  setTipo(e.target.value as "persona" | "inmobiliaria")
                  setErrores({})
                }}
              >
                <option value="persona">Propietario</option>
                <option value="inmobiliaria">Inmobiliaria</option>
              </Select>
              <span className="text-muted-foreground">
                {tipo === "inmobiliaria"
                  ? "Para publicar y gestionar inmuebles como inmobiliaria."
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
            <Campo
              id="nombre"
              label="Nombre completo"
              ayuda="Como aparece en tu documento."
              error={errores.nombre}
              autoComplete="name"
            />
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
            id={empresa ? "telefono" : "celular"}
            label={empresa ? "Teléfono de contacto" : "Celular"}
            ayuda={
              empresa
                ? "Para avisar de visitas y ofertas."
                : "Para avisarte de visitas y ofertas."
            }
            type="tel"
            error={empresa ? errores.telefono : errores.celular}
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
              ? "Después te pediremos la Cámara de Comercio y el RUT para verificar tu empresa o inmobiliaria."
              : "Después elegirás qué quieres hacer: comprar, vender o ambas."}{" "}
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
