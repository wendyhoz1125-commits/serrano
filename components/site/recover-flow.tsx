"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

import { Campo } from "@/components/site/access-form"
import { AuthShell } from "@/components/site/auth-shell"
import {
  copyEnviado,
  copyNueva,
  copyPaso1,
  StatusIcon,
} from "@/components/site/recover-parts"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const back = { href: "/acceso?modo=login", label: "← Volver a iniciar sesión" }

const card = "flex flex-col gap-5 rounded-xl border border-border bg-card p-6 md:p-10"

/** Paso 1 y 2: pedir el enlace y mostrar "Revisa tu correo". */
export function RecoverRequest() {
  const [correo, setCorreo] = useState("")
  const [error, setError] = useState("")
  const [enviado, setEnviado] = useState(false)
  const [espera, setEspera] = useState(0)

  useEffect(() => {
    if (espera <= 0) return
    const t = setTimeout(() => setEspera((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [espera])

  function enviar(e?: React.FormEvent) {
    e?.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(correo.trim())) {
      setError("Escribe un correo válido, por ejemplo nombre@correo.com.")
      return
    }
    setError("")
    setEnviado(true)
    setEspera(60)
  }

  if (enviado) {
    return (
      <AuthShell copy={copyEnviado} back={back}>
        <div className={card}>
          <StatusIcon kind="ok" />
          <h2 className="text-[26px] leading-tight">Revisa tu correo</h2>
          <p>
            Si <b>{correo.trim()}</b> tiene una cuenta con nosotros, te enviamos
            un enlace para crear una contraseña nueva. Puede tardar unos
            minutos.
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
            onClick={() => enviar()}
            className={cn(buttonVariants({ variant: "outline" }), "w-full cursor-pointer")}
          >
            Reenviar enlace
          </button>
          <p className="-mt-2 text-center text-muted-foreground" aria-live="polite">
            {espera > 0
              ? `Podrás reenviarlo en ${espera} segundos.`
              : "Ya puedes reenviarlo."}
          </p>
          <Link
            href="/acceso?modo=login"
            className={cn(buttonVariants(), "w-full")}
          >
            Volver a iniciar sesión
          </Link>
          <p className="text-muted-foreground">
            ¿Te equivocaste de correo?{" "}
            <button
              type="button"
              onClick={() => setEnviado(false)}
              className="cursor-pointer font-semibold text-foreground underline"
            >
              Escribirlo otra vez
            </button>
          </p>
          <p className="border-t-2 border-border pt-4 text-sm text-muted-foreground">
            Modo de prueba (aún no se envía el correo):{" "}
            <Link href="/recuperar/nueva?codigo=demo" className="font-semibold underline">
              abrir el enlace del correo
            </Link>
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell copy={copyPaso1} back={back}>
      <form onSubmit={enviar} noValidate className={card}>
        <h1 className="text-[26px] leading-tight">Recupera tu contraseña</h1>
        <p>
          Escribe el correo con el que te registraste y te enviaremos un enlace
          para crear una nueva.
        </p>
        <Campo
          id="correo"
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="Ej. camila.rodriguez@correo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          error={error}
        />
        <button
          type="submit"
          className={cn(buttonVariants({ size: "lg" }), "w-full cursor-pointer")}
        >
          Enviar enlace
        </button>
        <p className="text-muted-foreground">
          ¿La recordaste?{" "}
          <Link href="/acceso?modo=login" className="font-semibold text-foreground underline">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

/** Paso 3: crear la contraseña nueva (el enlace del correo trae ?codigo=). */
export function RecoverNew() {
  const router = useRouter()
  const params = useSearchParams()
  const codigo = params.get("codigo")
  const [clave, setClave] = useState("")
  const [repite, setRepite] = useState("")
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ clave?: string; repite?: string }>({})

  useEffect(() => {
    if (!codigo || codigo === "vencido") router.replace("/recuperar/vencido")
  }, [codigo, router])

  if (!codigo || codigo === "vencido") return null

  function guardar(e: React.FormEvent) {
    e.preventDefault()
    const next: typeof errores = {}
    if (clave.length < 8) next.clave = "Debe tener mínimo 8 caracteres."
    else if (!/[a-zA-Z]/.test(clave) || !/\d/.test(clave))
      next.clave = "Mezcla letras y números para que sea más segura."
    if (repite !== clave) next.repite = "Las contraseñas no coinciden."
    setErrores(next)
    if (Object.keys(next).length) return
    router.push("/recuperar/listo")
  }

  return (
    <AuthShell copy={copyNueva} back={back}>
      <form onSubmit={guardar} noValidate className={card}>
        <h1 className="text-[26px] leading-tight">Crea tu contraseña nueva</h1>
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
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={ver}
            onChange={(e) => setVer(e.target.checked)}
            className="size-5 cursor-pointer accent-primary"
          />
          Mostrar las contraseñas mientras escribo.
        </label>
        <button
          type="submit"
          className={cn(buttonVariants({ size: "lg" }), "w-full cursor-pointer")}
        >
          Guardar contraseña
        </button>
      </form>
    </AuthShell>
  )
}
