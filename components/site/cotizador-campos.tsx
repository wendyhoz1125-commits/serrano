"use client"

import { CircleAlert } from "lucide-react"
import { useState } from "react"

import { Pregunta } from "@/components/site/cotizadores"
import Link from "@/components/site/link"
import { Checkbox } from "@/components/ui/checkbox"
import {
  campoOscuro,
  Field,
  Input,
  Label,
  PhoneInput,
} from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

/* Piezas comunes de los cotizadores de Créditos y Seguros: campos, errores, segmentado y contacto. */

export const pesos = (x: number) => formatCOP(Math.round(x / 1000) * 1000)
export const millones = (x: number) => `$ ${x / 1_000_000} millones`
export const soloDigitos = (s: string) => s.replace(/\D/g, "")

/* Sobre la franja oscura, el rojo solo se lee como fondo: el mensaje va en blanco sobre `destructive-strong`. */
export const campo = cn(
  campoOscuro,
  "aria-invalid:border-2 aria-invalid:border-destructive aria-invalid:hover:border-destructive"
)

export function Campo({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Field className={cn("min-w-0 gap-1.5", className)}>
      <Label htmlFor={id} className="text-white">
        {label}
      </Label>
      {children}
      {error && (
        <span
          id={`${id}-nota`}
          role="alert"
          className="flex w-fit gap-1.5 rounded-md bg-destructive-strong px-2 py-1 text-sm font-semibold text-white"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
          {error}
        </span>
      )}
    </Field>
  )
}

/** El error sale mientras se escribe; un campo vacío solo se marca al pedir la cotización. */
export function avisos(
  errores: Record<string, string>,
  escrito: Record<string, string>,
  intento: boolean
) {
  const ver = (k: string) => (intento || escrito[k] ? errores[k] : undefined)
  const atributos = (k: string) => ({
    id: `cot-${k}`,
    "aria-invalid": ver(k) ? true : undefined,
    "aria-describedby": ver(k) ? `cot-${k}-nota` : undefined,
  })
  return { ver, atributos }
}

/** Entrada de dinero en pesos; guarda solo los dígitos. */
export function dinero(v: string, set: (x: string) => void) {
  return {
    inputMode: "numeric" as const,
    autoComplete: "off",
    placeholder: "$ 0",
    className: campo,
    value: v ? formatCOP(Number(v)) : "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      set(soloDigitos(e.target.value).slice(0, 11)),
  }
}

export function enfocarPrimero(errores: Record<string, string>) {
  const primero = Object.keys(errores)[0]
  if (primero)
    document
      .querySelector<HTMLElement>(
        primero === "acepta" ? "[data-cot-acepta]" : `#cot-${primero}`
      )
      ?.focus()
}

export function Segmentado<T extends string>({
  titulo,
  name,
  valor,
  opciones,
  onChange,
}: {
  titulo: string
  name: string
  valor: T
  opciones: readonly (readonly [T, string])[]
  onChange: (v: T) => void
}) {
  return (
    <fieldset className="flex min-w-0 gap-0.5 rounded-lg border border-white/25 bg-black/45 p-0.5">
      <legend className="sr-only">{titulo}</legend>
      {opciones.map(([v, l]) => (
        <label
          key={v}
          className="flex min-h-9 flex-auto cursor-pointer items-center justify-center rounded-md px-1 text-sm font-semibold whitespace-nowrap text-[#e4e7ea] hover:bg-white/15 has-checked:bg-white has-checked:text-[#1a1c1e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white sm:px-3 @max-[270px]:text-xs"
        >
          <input
            type="radio"
            name={name}
            checked={valor === v}
            onChange={() => onChange(v)}
            className="sr-only"
          />
          {l}
        </label>
      ))}
    </fieldset>
  )
}

/** Datos de contacto de quien cotiza sin sesión. */
export function useContacto(sesion: string) {
  const [nombre, setNombre] = useState("")
  const [correo, setCorreo] = useState("")
  const [celular, setCelular] = useState("")
  const [acepta, setAcepta] = useState(false)

  const errores: Record<string, string> = {}
  if (!sesion) {
    if (nombre.trim().length < 3) errores.nombre = "Escribe tu nombre."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()))
      errores.correo = "Escribe un correo válido."
    if (soloDigitos(celular).length !== 10)
      errores.celular = "Escribe un celular de 10 dígitos."
    if (!acepta) errores.acepta = "Acepta la política para continuar."
  }

  return {
    nombre,
    setNombre,
    correo,
    setCorreo,
    celular,
    setCelular,
    acepta,
    setAcepta,
    errores,
    escrito: { nombre, correo, celular },
  }
}

export function DatosContacto({
  contacto: c,
  ver,
  atributos,
}: {
  contacto: ReturnType<typeof useContacto>
} & ReturnType<typeof avisos>) {
  return (
    <Pregunta titulo="Tus datos">
      <div className="grid items-start gap-4 @md:grid-cols-2">
        <Campo
          id="cot-nombre"
          label="Nombre completo"
          error={ver("nombre")}
          className="@md:col-span-2"
        >
          <Input
            {...atributos("nombre")}
            autoComplete="name"
            value={c.nombre}
            onChange={(e) => c.setNombre(e.target.value)}
            className={campo}
          />
        </Campo>
        <Campo id="cot-correo" label="Correo" error={ver("correo")}>
          <Input
            {...atributos("correo")}
            type="email"
            autoComplete="email"
            value={c.correo}
            onChange={(e) => c.setCorreo(e.target.value)}
            className={campo}
          />
        </Campo>
        <Campo id="cot-celular" label="Celular" error={ver("celular")}>
          <PhoneInput
            {...atributos("celular")}
            campo={campo}
            value={c.celular}
            onChange={(e) => c.setCelular(e.target.value)}
          />
        </Campo>
      </div>
      <div className="mt-4 flex items-center gap-2.5">
        <Checkbox
          id="cot-acepta"
          data-cot-acepta
          checked={c.acepta}
          onCheckedChange={(v) => c.setAcepta(v === true)}
          aria-invalid={ver("acepta") ? true : undefined}
          className="border-white data-checked:border-white data-checked:bg-white data-checked:text-[#1a1c1e]"
        />
        <label
          htmlFor="cot-acepta"
          className="text-sm whitespace-nowrap text-white"
        >
          {/* En pantallas muy angostas se acorta para no pasar a dos renglones. */}
          Acepto <span className="@max-[340px]:sr-only">la </span>
          <Link
            href="/politica-de-datos"
            target="_blank"
            className="font-semibold underline"
          >
            <span className="@max-[340px]:sr-only">política de </span>
            tratamiento de datos
          </Link>
        </label>
      </div>
      {ver("acepta") && (
        <p
          role="alert"
          className="mt-1.5 flex w-fit gap-1.5 rounded-md bg-destructive-strong px-2 py-1 text-sm font-semibold text-white"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
          {ver("acepta")}
        </p>
      )}
    </Pregunta>
  )
}
