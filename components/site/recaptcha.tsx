"use client"

import { useEffect, useRef, useState } from "react"

type Grecaptcha = {
  ready: (cb: () => void) => void
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string
      callback: (token: string) => void
      "expired-callback": () => void
      "error-callback": () => void
      hl?: string
    }
  ) => number
  reset: (id?: number) => void
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? ""

/**
 * Casilla "No soy un robot" de Google reCAPTCHA v2.
 * - Con NEXT_PUBLIC_RECAPTCHA_SITE_KEY carga el reCAPTCHA real de Google.
 * - Sin la clave muestra una casilla de prueba local (no protege nada).
 * El token real debe verificarse en el servidor con la clave secreta.
 */
export function Recaptcha({
  onChange,
  error,
}: {
  onChange: (token: string | null) => void
  error?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<number | null>(null)
  const [demo, setDemo] = useState(false)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    if (!SITE_KEY) return
    let cancelled = false

    function render() {
      if (cancelled || !box.current || !window.grecaptcha) return
      window.grecaptcha.ready(() => {
        if (cancelled || !box.current || widget.current !== null) return
        widget.current = window.grecaptcha!.render(box.current, {
          sitekey: SITE_KEY,
          hl: "es",
          callback: (t) => onChange(t),
          "expired-callback": () => onChange(null),
          "error-callback": () => {
            onChange(null)
            setFallo(true)
          },
        })
      })
    }

    if (window.grecaptcha) {
      render()
    } else {
      const s = document.createElement("script")
      s.src = "https://www.google.com/recaptcha/api.js?render=explicit"
      s.async = true
      s.defer = true
      s.onload = render
      s.onerror = () => setFallo(true)
      document.head.appendChild(s)
    }
    return () => {
      cancelled = true
    }
  }, [onChange])

  return (
    <div className="flex flex-col gap-1.5">
      {SITE_KEY ? (
        <>
          <div ref={box} />
          {fallo && (
            <p role="alert" className="text-destructive">
              No pudimos cargar la verificación. Revisa tu conexión y recarga la página.
            </p>
          )}
        </>
      ) : (
        <label
          className={
            "flex w-fit cursor-pointer items-center gap-4 rounded-lg border-2 bg-accent px-4 py-3 font-semibold" +
            (error ? " border-destructive" : " border-border")
          }
        >
          <input
            type="checkbox"
            checked={demo}
            onChange={(e) => {
              setDemo(e.target.checked)
              onChange(e.target.checked ? "demo" : null)
            }}
            aria-invalid={!!error}
            className="size-6 cursor-pointer accent-primary"
          />
          No soy un robot
          <span className="text-sm font-normal text-muted-foreground">
            (modo de prueba)
          </span>
        </label>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
