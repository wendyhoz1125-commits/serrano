"use client"

import { useState } from "react"

import { Campo } from "@/components/site/access-form"
import { buttonVariants } from "@/components/ui/button"
import {
  type Cuenta,
  enviarCodigos,
  guardarCuenta,
  MAX_INTENTOS,
  resolverIdentidad,
} from "@/lib/identidad"
import { cn } from "@/lib/utils"

export type PasoCuenta = "codigo" | "identidad" | "revision"

export function pasoDe(cuenta: Cuenta): PasoCuenta {
  if (cuenta.estado === "revision") return "revision"
  return cuenta.contactoVerificado ? "identidad" : "codigo"
}

export const textosPaso: Record<PasoCuenta, { title: string; description: string }> = {
  codigo: {
    title: "Verifica tu correo y celular",
    description: "Paso 1 de 2. Te enviamos un código a cada uno.",
  },
  identidad: {
    title: "Valida tu identidad",
    description:
      "Paso 2 de 2. Así sabemos que quien visita, oferta o publica es quien dice ser.",
  },
  revision: {
    title: "Estamos revisando tu identidad",
    description: "No pudimos validarla de forma automática.",
  },
}

const boton = cn(buttonVariants({ size: "lg" }), "cursor-pointer")

/** Pasos que siguen al registro: códigos, identidad y, si no se logra, revisión de un asesor. */
export function VerificacionCuenta({
  cuenta,
  onCuenta,
  onActiva,
  onCerrar,
}: {
  cuenta: Cuenta
  onCuenta: (c: Cuenta) => void
  onActiva: (c: Cuenta) => void
  onCerrar: () => void
}) {
  const paso = pasoDe(cuenta)
  if (paso === "codigo")
    return <Codigos cuenta={cuenta} onCuenta={onCuenta} />
  if (paso === "identidad")
    return <Identidad cuenta={cuenta} onCuenta={onCuenta} onActiva={onActiva} />
  return (
    <div className="flex flex-col gap-5">
      <p>
        Un asesor la revisará y te responderá a <b>{cuenta.correo || "tu correo"}</b> en máximo
        2 días hábiles. Mientras tanto puedes seguir viendo inmuebles y cotizando
        sin iniciar sesión.
      </p>
      <button type="button" className={boton} onClick={onCerrar}>
        Entendido
      </button>
    </div>
  )
}

function Codigos({
  cuenta,
  onCuenta,
}: {
  cuenta: Cuenta
  onCuenta: (c: Cuenta) => void
}) {
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [aviso, setAviso] = useState("")

  function reenviar() {
    const nueva = enviarCodigos(cuenta)
    setErrores({})
    setAviso(
      nueva
        ? "Te enviamos códigos nuevos."
        : "Ya pediste 5 códigos en una hora. Espera un rato para pedir otro."
    )
    if (nueva) onCuenta(nueva)
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const c = cuenta.codigos
    const next: Record<string, string> = {}
    if (!c || Date.now() > c.vence) {
      next.codigoCorreo = "El código venció. Pide uno nuevo."
    } else {
      if (String(d.get("codigoCorreo")).trim() !== c.correo)
        next.codigoCorreo = "El código no coincide. Revisa tu correo."
      if (String(d.get("codigoCelular")).trim() !== c.celular)
        next.codigoCelular = "El código no coincide. Revisa tus mensajes."
    }
    setErrores(next)
    setAviso("")
    if (Object.keys(next).length) return
    onCuenta(
      guardarCuenta({ ...cuenta, contactoVerificado: true, codigos: undefined })
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {cuenta.codigos && (
        <p className="rounded-lg bg-accent px-4 py-3">
          <b>Modo de prueba.</b> Código del correo:{" "}
          <b data-codigo="correo">{cuenta.codigos.correo}</b> · del celular:{" "}
          <b data-codigo="celular">{cuenta.codigos.celular}</b>
        </p>
      )}
      <Campo
        id="codigoCorreo"
        label="Código enviado al correo"
        ayuda={`A ${cuenta.correo}. Vence en 10 minutos.`}
        error={errores.codigoCorreo}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
      />
      <Campo
        id="codigoCelular"
        label="Código enviado al celular"
        ayuda={`Al ${cuenta.celular}.`}
        error={errores.codigoCelular}
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
      />
      <button type="submit" className={boton}>
        Verificar
      </button>
      <button
        type="button"
        onClick={reenviar}
        className="w-fit cursor-pointer self-center font-semibold underline"
      >
        Reenviar códigos
      </button>
      <p role="status" className="text-center text-muted-foreground">
        {aviso}
      </p>
    </form>
  )
}

function Identidad({
  cuenta,
  onCuenta,
  onActiva,
}: {
  cuenta: Cuenta
  onCuenta: (c: Cuenta) => void
  onActiva: (c: Cuenta) => void
}) {
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [fallar, setFallar] = useState(false)
  const [validando, setValidando] = useState(false)
  const quien = cuenta.empresa ? "del representante legal" : "de tu documento"

  const archivos = [
    { id: "frente", label: `Foto del frente ${quien}` },
    { id: "reverso", label: `Foto del reverso ${quien}` },
    {
      id: "rostro",
      label: cuenta.empresa ? "Selfie del representante legal" : "Selfie",
      capture: "user" as const,
    },
    ...(cuenta.empresa
      ? [{ id: "camara", label: "Certificado de Cámara de Comercio", pdf: true }]
      : []),
  ]

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const next: Record<string, string> = {}
    for (const a of archivos) {
      const f = d.get(a.id)
      if (!(f instanceof File) || !f.name) next[a.id] = "Falta este archivo."
    }
    setErrores(next)
    if (Object.keys(next).length) return
    setValidando(true)
    /* Simula la respuesta del proveedor de identidad. */
    setTimeout(() => {
      setValidando(false)
      const nueva = resolverIdentidad(cuenta, !fallar)
      if (nueva.estado === "activa") onActiva(nueva)
      else onCuenta(nueva)
    }, 1200)
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {cuenta.intentos > 0 && (
        <p role="alert" className="text-destructive">
          No pudimos validar tu identidad. Usa fotos nítidas, sin reflejos, y
          vuelve a intentar. Te queda
          {MAX_INTENTOS - cuenta.intentos === 1
            ? " 1 intento."
            : `n ${MAX_INTENTOS - cuenta.intentos} intentos.`}
        </p>
      )}
      {archivos.map((a) => (
        <Campo
          key={a.id}
          id={a.id}
          label={a.label}
          type="file"
          accept={"pdf" in a ? "application/pdf,image/*" : "image/*"}
          capture={"capture" in a ? a.capture : undefined}
          error={errores[a.id]}
          className="cursor-pointer py-1 file:mr-3 file:cursor-pointer file:font-semibold"
        />
      ))}
      <label className="flex cursor-pointer items-center gap-3 text-muted-foreground">
        <input
          type="checkbox"
          checked={fallar}
          onChange={(e) => setFallar(e.target.checked)}
          className="size-5 cursor-pointer accent-primary"
        />
        Modo de prueba: simular que la validación falla
      </label>
      <button type="submit" disabled={validando} className={boton}>
        {validando ? "Validando…" : "Validar identidad"}
      </button>
    </form>
  )
}
