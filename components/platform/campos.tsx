"use client"

import { createContext, useContext, useEffect, useState } from "react"

import { Ayuda } from "@/components/platform/formulario"
import { MoneyInput as MoneyBase, Opcional } from "@/components/platform/parts"
import {
  Field as FieldBase,
  Input as InputBase,
  Label,
  PhoneInput as PhoneBase,
  Select as SelectBase,
} from "@/components/ui/input"

/**
 * Errores por campo: la clave es el `id` del campo y el valor, lo que se lee debajo.
 * Un texto vacío marca el campo sin repetir un mensaje que ya está a la vista.
 */
export type ErroresCampos = Record<string, string>

const Contexto = createContext<ErroresCampos>({})
export const ErroresDeCampos = Contexto.Provider

/** Mensaje de un campo: si está vacío dice que es obligatorio; si no, qué corregir. */
export const pedir = (valor: string, mensaje: string) =>
  valor.trim() === "" ? `Campo obligatorio. ${mensaje}` : mensaje

/** Atributos del control según su error. */
export function atributosError(errores: ErroresCampos, id?: string) {
  if (!id || !(id in errores)) return {}
  return {
    "aria-invalid": true as const,
    "aria-describedby": errores[id] ? `${id}-error` : undefined,
  }
}
export const useAtributosError = (id?: string) =>
  atributosError(useContext(Contexto), id)

/** Texto del error, debajo del campo. */
export function ErrorCampo({ id }: { id: string }) {
  const mensaje = useContext(Contexto)[id]
  if (!mensaje) return null
  return (
    <p
      id={`${id}-error`}
      className="text-sm leading-snug font-medium text-destructive"
    >
      {mensaje}
    </p>
  )
}

/** `Field` que muestra el error de su campo. */
export function Field({
  campo,
  children,
  ...props
}: React.ComponentProps<typeof FieldBase> & { campo?: string }) {
  const errores = useContext(Contexto)
  return (
    <FieldBase
      data-campo-error={campo && campo in errores ? campo : undefined}
      {...props}
    >
      {children}
      {campo && <ErrorCampo id={campo} />}
    </FieldBase>
  )
}

/** Campo completo: etiqueta, control, ayuda y error. El control lleva el mismo `id`. */
export function Campo({
  id,
  label,
  opcional,
  ayuda,
  className,
  children,
}: {
  id: string
  label: string
  opcional?: boolean
  ayuda?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <Field campo={id} className={className}>
      <Label htmlFor={id}>
        {label}
        {opcional && <Opcional />}
      </Label>
      {children}
      {ayuda && <Ayuda>{ayuda}</Ayuda>}
    </Field>
  )
}

export function PhoneInput(props: React.ComponentProps<typeof PhoneBase>) {
  return <PhoneBase {...props} {...useAtributosError(props.id)} />
}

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
export const anioActual = 2026
const anios = Array.from({ length: 70 }, (_, i) => String(anioActual - 18 - i))

type Fecha = { dia: string; mes: string; anio: string }

/** Fecha de nacimiento en una sola línea: día, mes y año. */
export function FechaNacimiento({
  id,
  value,
  onChange,
}: {
  id: string
  value: Fecha
  onChange: (f: Partial<Fecha>) => void
}) {
  const error = useAtributosError(id)
  return (
    <Field campo={id}>
      <Label htmlFor={id}>Fecha de nacimiento</Label>
      <div className="grid grid-cols-[1fr_1.7fr_1.2fr] gap-2">
        <SelectBase
          id={id}
          aria-label="Día"
          value={value.dia}
          onChange={(e) => onChange({ dia: e.target.value })}
          {...error}
        >
          <option value="">Día</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i}>{i + 1}</option>
          ))}
        </SelectBase>
        <SelectBase
          aria-label="Mes"
          value={value.mes}
          onChange={(e) => onChange({ mes: e.target.value })}
          {...error}
        >
          <option value="">Mes</option>
          {meses.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </SelectBase>
        <SelectBase
          aria-label="Año"
          value={value.anio}
          onChange={(e) => onChange({ anio: e.target.value })}
          {...error}
        >
          <option value="">Año</option>
          {anios.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </SelectBase>
      </div>
    </Field>
  )
}

export function Input(props: React.ComponentProps<typeof InputBase>) {
  return <InputBase {...props} {...useAtributosError(props.id)} />
}

export function Select(props: React.ComponentProps<typeof SelectBase>) {
  return <SelectBase {...props} {...useAtributosError(props.id)} />
}

export function MoneyInput(props: React.ComponentProps<typeof MoneyBase>) {
  const error = useAtributosError(props.id)
  return (
    <MoneyBase
      {...props}
      invalid={error["aria-invalid"]}
      describedBy={error["aria-describedby"]}
    />
  )
}

/**
 * Marca los campos con error al pulsar «Continuar» y lleva a la persona al primero.
 * Cada marca se quita sola al corregir el campo; lo que se agregue después no nace marcado.
 */
export function useMarcas(actuales: ErroresCampos) {
  const [marcados, setMarcados] = useState<string[]>([])
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!intento) return
    const caja = document.querySelector<HTMLElement>("[data-campo-error]")
    if (!caja) return
    const control =
      caja.querySelector<HTMLElement>("[aria-invalid=true]") ??
      caja.querySelector<HTMLElement>("input, button")
    control?.focus({ preventScroll: true })
    caja.scrollIntoView({ block: "center" })
  }, [intento])

  return {
    errores: Object.fromEntries(
      Object.entries(actuales).filter(([k]) => marcados.includes(k))
    ) as ErroresCampos,
    marcar() {
      setMarcados(Object.keys(actuales))
      setIntento((n) => n + 1)
    },
    limpiar: () => setMarcados([]),
  }
}

/** Resumen junto a los botones: cuántos campos faltan. */
export function AvisoErrores({
  errores,
  documentos,
}: {
  errores: ErroresCampos
  documentos?: boolean
}) {
  const n = Object.keys(errores).length
  if (!n) return null
  const que = documentos ? "documento" : "campo"
  return (
    <p role="alert" className="font-semibold text-destructive">
      {n === 1
        ? `Revisa el ${que} marcado en rojo.`
        : `Revisa los ${n} ${que}s marcados en rojo.`}
    </p>
  )
}
