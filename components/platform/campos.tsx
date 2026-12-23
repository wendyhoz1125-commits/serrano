"use client"

import { createContext, useContext, useEffect, useState } from "react"

import { MoneyInput as MoneyBase } from "@/components/platform/parts"
import {
  Field as FieldBase,
  Input as InputBase,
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
