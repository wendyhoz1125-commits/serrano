"use client"

import { Check, CircleAlert } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { Campo } from "@/components/site/access-form"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/* Recuperar la contraseña, dentro de la ventana de acceso (`AccessModal`). */

export type PasoClave = "correo" | "enviado" | "nueva" | "listo" | "vencido"
export type EstadoClave = { paso: PasoClave; codigo?: string }

export const textosClave: Record<
  PasoClave,
  { title: string; description: string }
> = {
  correo: {
    title: "Recupera tu contraseña",
    description:
      "Escribe el correo con el que te registraste y te enviaremos un enlace para crear una nueva.",
  },
  enviado: {
    title: "Revisa tu correo",
    description:
      "Si no ves el enlace en unos minutos, busca en la carpeta de spam.",
  },
  nueva: {
    title: "Crea tu contraseña nueva",
    description: "Elige una que puedas recordar y que no uses en otros sitios.",
  },
  listo: {
    title: "Tu contraseña se actualizó",
    description: "Ya puedes iniciar sesión con tu contraseña nueva.",
  },
  vencido: {
    title: "Este enlace venció",
    description:
      "Por seguridad, cada enlace dura 1 hora y se usa una sola vez.",
  },
}

/** Paso que corresponde a una dirección `/recuperar…`; `null` si no es de recuperar. */
export function claveDeRuta(href: string): EstadoClave | null {
  const [ruta, resto = ""] = href.split("#")[0].split("?")
  const m = ruta.match(/^\/recuperar(?:\/(nueva|listo|vencido))?\/?$/)
  if (!m) return null
  if (m[1] !== "nueva")
    return { paso: (m[1] as PasoClave | undefined) ?? "correo" }
  const codigo = new URLSearchParams(resto).get("codigo")
  return codigo && codigo !== "vencido"
    ? { paso: "nueva", codigo }
    : { paso: "vencido" }
}

const principal = cn(buttonVariants({ size: "lg" }), "w-full cursor-pointer")
const enlace = "font-semibold text-foreground underline"

/* Los enlaces a /acceso y /recuperar los atiende la ventana: cambia de paso sin salir de la página. */
export function RecuperarClave({
  estado,
  onEstado,
}: {
  estado: EstadoClave
  onEstado: (e: EstadoClave) => void
}) {
  const { paso, codigo } = estado
  const [correo, setCorreo] = useState("")
  const [espera, setEspera] = useState(0)
  const caja = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (espera <= 0) return
    const t = setTimeout(() => setEspera((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [espera])

  /* Al cambiar de paso el foco sigue en la ventana: en el primer campo o, si no hay, en el contenido. */
  useEffect(() => {
    const campo = caja.current?.querySelector<HTMLElement>("input")
    ;(campo ?? caja.current)?.focus()
  }, [paso])

  return (
    <div ref={caja} tabIndex={-1} className="flex flex-col gap-5 outline-none">
      {paso === "correo" && (
        <PedirEnlace
          correo={correo}
          onCorreo={setCorreo}
          onEnviar={() => {
            setEspera(60)
            onEstado({ paso: "enviado" })
          }}
        />
      )}
      {paso === "enviado" && (
        <>
          <Icono kind="ok" />
          <p>
            Si <b className="break-words">{correo.trim()}</b> tiene una cuenta
            con nosotros, te enviamos un enlace para crear una contraseña nueva.
          </p>
          <p
            role="status"
            className="rounded-lg border-2 border-success bg-success-soft px-4 py-3 font-semibold text-success"
          >
            El enlace vence en 1 hora.
          </p>
          <button
            type="button"
            disabled={espera > 0}
            onClick={() => setEspera(60)}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full cursor-pointer"
            )}
          >
            Reenviar enlace
          </button>
          <p className="-mt-2 text-center text-muted-foreground">
            {espera > 0
              ? `Podrás reenviarlo en ${espera} segundos.`
              : "Ya puedes reenviarlo."}
          </p>
          <Link href="/acceso?modo=login" className={principal}>
            Volver a iniciar sesión
          </Link>
          <p className="text-muted-foreground">
            ¿Te equivocaste de correo?{" "}
            <button
              type="button"
              onClick={() => onEstado({ paso: "correo" })}
              className={cn(enlace, "cursor-pointer")}
            >
              Escribirlo otra vez
            </button>
          </p>
          <p className="border-t-2 border-border pt-4 text-sm text-muted-foreground">
            Modo de prueba (aún no se envía el correo):{" "}
            <Link
              href="/recuperar/nueva?codigo=demo"
              className="font-semibold underline"
            >
              abrir el enlace del correo
            </Link>
          </p>
        </>
      )}
      {paso === "nueva" && (
        <ClaveNueva
          codigo={codigo}
          onGuardada={() => onEstado({ paso: "listo" })}
        />
      )}
      {paso === "listo" && (
        <>
          <Icono kind="ok" />
          <p>
            Por seguridad cerramos tus sesiones abiertas en otros equipos y te
            enviamos un correo de confirmación.
          </p>
          <Link href="/acceso?modo=login" className={principal}>
            Iniciar sesión
          </Link>
        </>
      )}
      {paso === "vencido" && (
        <>
          <Icono kind="warn" />
          <p>
            Tu contraseña actual no ha cambiado. Pide un enlace nuevo y lo
            recibes en unos minutos.
          </p>
          <Link href="/recuperar" className={principal}>
            Pedir un enlace nuevo
          </Link>
          <Recordada />
        </>
      )}
    </div>
  )
}

function PedirEnlace({
  correo,
  onCorreo,
  onEnviar,
}: {
  correo: string
  onCorreo: (v: string) => void
  onEnviar: () => void
}) {
  const [error, setError] = useState("")

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(correo.trim()))
      return setError(
        "Escribe un correo válido, por ejemplo nombre@correo.com."
      )
    onEnviar()
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <Campo
        id="correo"
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        placeholder="Ej. camila.rodriguez@correo.com"
        value={correo}
        onChange={(e) => onCorreo(e.target.value)}
        error={error}
      />
      <button type="submit" className={principal}>
        Enviar enlace
      </button>
      <Recordada />
    </form>
  )
}

function ClaveNueva({
  codigo,
  onGuardada,
}: {
  codigo?: string
  onGuardada: () => void
}) {
  const [clave, setClave] = useState("")
  const [repite, setRepite] = useState("")
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ clave?: string; repite?: string }>(
    {}
  )

  function guardar(e: React.FormEvent) {
    e.preventDefault()
    const next: typeof errores = {}
    if (clave.length < 8) next.clave = "Debe tener mínimo 8 caracteres."
    else if (!/[a-zA-Z]/.test(clave) || !/\d/.test(clave))
      next.clave = "Mezcla letras y números para que sea más segura."
    if (repite !== clave) next.repite = "Las contraseñas no coinciden."
    setErrores(next)
    if (!Object.keys(next).length) onGuardada()
  }

  return (
    <form onSubmit={guardar} noValidate className="flex flex-col gap-5">
      <Campo
        id="clave"
        label="Contraseña nueva"
        ayuda="Mínimo 8 caracteres, con letras y números."
        type={ver ? "text" : "password"}
        autoComplete="new-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        error={errores.clave}
      />
      <Campo
        id="repite"
        label="Repite la contraseña"
        type={ver ? "text" : "password"}
        autoComplete="new-password"
        value={repite}
        onChange={(e) => setRepite(e.target.value)}
        error={errores.repite}
      />
      {/* El servidor lo necesita para saber de quién es la contraseña. */}
      <input type="hidden" name="codigo" value={codigo ?? ""} />
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={ver}
          onChange={(e) => setVer(e.target.checked)}
          className="size-5 cursor-pointer accent-primary"
        />
        Mostrar las contraseñas mientras escribo.
      </label>
      <button type="submit" className={principal}>
        Guardar contraseña
      </button>
    </form>
  )
}

function Recordada() {
  return (
    <p className="text-muted-foreground">
      ¿La recordaste?{" "}
      <Link href="/acceso?modo=login" className={enlace}>
        Iniciar sesión
      </Link>
    </p>
  )
}

function Icono({ kind }: { kind: "ok" | "warn" }) {
  const Icon = kind === "ok" ? Check : CircleAlert
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-14 items-center justify-center rounded-full border-2",
        kind === "ok"
          ? "border-success bg-success-soft text-success"
          : "border-input bg-accent text-foreground"
      )}
    >
      <Icon className="size-7" strokeWidth={2.8} />
    </span>
  )
}
