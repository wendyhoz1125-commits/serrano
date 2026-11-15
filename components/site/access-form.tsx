"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"

import { AuthShell } from "@/components/site/auth-shell"
import { Recaptcha } from "@/components/site/recaptcha"
import { buttonVariants } from "@/components/ui/button"
import { Field, Input, Label, PhoneInput } from "@/components/ui/input"
import { guardarNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

const copy = {
  registro: {
    eyebrow: "Una cuenta, todo el proceso",
    title: "Crea tu cuenta y haz todo desde ahí",
    text: "No hay formularios sueltos: desde tu sesión haces cada paso, a tu ritmo.",
    items: [
      "Mira inmuebles y proyectos sin presiones",
      "Agenda visitas y negocia desde tu cuenta",
      "Publica tu inmueble y sube tus fotos",
      "Agenda la sesión fotográfica de tu inmueble",
    ],
  },
  login: {
    eyebrow: "Qué bueno verte de nuevo",
    title: "Entra a tu cuenta y sigue donde lo dejaste",
    text: "Tus visitas, ofertas, créditos y seguros te esperan en un solo lugar.",
    items: [
      "Revisa tus visitas agendadas",
      "Sigue tus negociaciones y ofertas",
      "Administra tus inmuebles publicados",
      "Consulta el estado de tu crédito o tu seguro",
    ],
  },
}

export function AccessForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [modo, setModo] = useState<"registro" | "login">(
    params.get("modo") === "login" ? "login" : "registro"
  )
  const [verClave, setVerClave] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const onCaptcha = useCallback((t: string | null) => setCaptcha(t), [])
  const [errores, setErrores] = useState<Record<string, string>>({})
  const c = copy[modo]

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const val = (k: string) => String(d.get(k) ?? "").trim()
    const next: Record<string, string> = {}
    if (modo === "registro" && val("nombre").length < 3)
      next.nombre = "Escribe tu nombre completo."
    if (!/^\S+@\S+\.\S+$/.test(val("correo")))
      next.correo = "Escribe un correo válido, por ejemplo nombre@correo.com."
    if (modo === "registro" && val("celular").replace(/\D/g, "").length < 10)
      next.celular = "Escribe tu celular con 10 dígitos."
    if (val("clave").length < 8) next.clave = "Debe tener mínimo 8 caracteres."
    if (modo === "registro" && !d.get("terminos"))
      next.terminos = "Para continuar, acepta los términos."
    if (modo === "registro" && !captcha)
      next.captcha = "Confirma que no eres un robot."
    setErrores(next)
    if (Object.keys(next).length) return
    const nombre =
      modo === "registro" ? val("nombre") : val("correo").split("@")[0]
    guardarNombre(nombre.split(" ")[0])
    /* Si venía de la plataforma, vuelve a donde estaba (solo rutas del propio sitio). */
    const volver = params.get("volver")
    router.push(
      volver && volver.startsWith("/") && !volver.startsWith("//")
        ? volver
        : "/plataforma"
    )
  }

  return (
    <AuthShell copy={c} back={{ href: "/", label: "← Volver al inicio" }}>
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
          <Campo
            id="nombre"
            label="Nombre completo"
            ayuda="Como aparece en tu documento."
            error={errores.nombre}
            autoComplete="name"
          />
        )}
        <Campo
          id="correo"
          label="Correo electrónico"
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
            label="Celular"
            ayuda="Para avisarte de visitas y ofertas."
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
              <span>Acepto los <a href="/terminos-de-uso/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">términos de uso</a> y la <a href="/politica-de-datos/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">política de privacidad</a>.</span>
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
          {modo === "registro"
            ? "Después elegirás qué quieres hacer: comprar, vender o ambas."
            : "¿Aún no tienes cuenta?"}{" "}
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
    </AuthShell>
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
