"use client"

import { Check, LoaderCircle } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { Exclusividad } from "@/components/platform/exclusividad"
import { conIdentidad } from "@/components/site/access-modal"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { textoSesion, type SesionFotos } from "@/lib/fotos"
import { comision, IVA, MESES_CONTRATO } from "@/lib/publicar"
import { cn } from "@/lib/utils"

type Etapa = "validando" | "contrato" | "firmas" | "vencido" | "publicado"

const revisiones = [
  "Matrícula sin otro anuncio",
  "Ubicación y comisión",
  "Documentos del inmueble",
  "Titulares y poder",
]

/**
 * Lo que pasa después de enviar (flujo 2): validación automática, contrato de corretaje y publicación,
 * sin revisión manual. Demostración: la validación siempre pasa.
 */
export function PublicarFinal({
  nombre,
  ciudad,
  precio,
  porcentaje,
  otrosDuenos,
  conAsesor,
  fotos,
  proyecto,
}: {
  nombre: string
  ciudad: string
  precio: number
  /** Comisión acordada (fracción del precio, sin IVA). */
  porcentaje: number
  /** Nombres de los demás dueños: todos firman el contrato. */
  otrosDuenos: string[]
  /** Se asigna asesor ya: lo pidió o el dueño no atenderá las visitas. */
  conAsesor: boolean
  /** Sesión de fotos pedida en el formulario. */
  fotos?: SesionFotos | null
  proyecto?: boolean
}) {
  const [etapa, setEtapa] = useState<Etapa>("validando")
  const [listas, setListas] = useState(0)
  const [exclusivo, setExclusivo] = useState<"si" | "no">("no")
  const c = comision(precio, porcentaje)
  const pct = (n: number) =>
    (n * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })
  const que = proyecto ? "proyecto" : "inmueble"

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [etapa])

  useEffect(() => {
    if (etapa !== "validando") return
    const t = setInterval(() => setListas((n) => n + 1), 500)
    const fin = setTimeout(
      () => setEtapa("contrato"),
      500 * revisiones.length + 700
    )
    return () => {
      clearInterval(t)
      clearTimeout(fin)
    }
  }, [etapa])

  const pasos: [string, string][] = [
    ["Enviado", "Hoy"],
    ["Validación", "Automática, en segundos"],
    ["Firma del contrato", `Contrato de corretaje por ${MESES_CONTRATO} meses`],
    ["Publicado", `Tu ${que} aparece en la web`],
  ]
  const actual = {
    validando: 1,
    contrato: 2,
    firmas: 2,
    vencido: 2,
    publicado: 4,
  }[etapa]

  return (
    <div className="flex flex-col gap-6">
      <Card className="items-center gap-3.5 px-7 py-9 text-center">
        {etapa === "publicado" ? (
          <span className="flex size-[72px] items-center justify-center rounded-full bg-success text-background shadow-[0_0_0_10px_var(--success-soft)]">
            <Check aria-hidden className="size-9" strokeWidth={3} />
          </span>
        ) : (
          <span className="flex size-[72px] items-center justify-center rounded-full bg-accent">
            {etapa === "validando" ? (
              <LoaderCircle aria-hidden className="size-9 animate-spin" />
            ) : (
              <Check aria-hidden className="size-9" strokeWidth={3} />
            )}
          </span>
        )}
        <h1 className="text-[28px]">
          {etapa === "validando" && `Validando tu ${que}`}
          {etapa === "contrato" && "Todo está en orden. Falta el contrato"}
          {etapa === "firmas" && "Falta que firmen los demás dueños"}
          {etapa === "vencido" && "No firmaron el contrato a tiempo"}
          {etapa === "publicado" && `Tu ${que} ya está publicado`}
        </h1>
        <p className="max-w-[560px]">
          {etapa === "validando" &&
            "Validamos los datos y los documentos de forma automática. No tienes que esperar a nadie."}
          {etapa === "contrato" &&
            `Firma el contrato de corretaje y lo publicamos de inmediato.`}
          {etapa === "firmas" &&
            "Les enviamos el contrato. Tienen 5 días hábiles; si no firman a tiempo, vuelve a borrador."}
          {etapa === "vencido" &&
            "Pasaron 5 días hábiles sin la firma de todos los dueños: tu publicación volvió a Borrador. Tus datos y documentos siguen guardados."}
          {etapa === "publicado" &&
            (conAsesor
              ? "Ya está en la web. Te asignamos un asesor por zona para acompañarte."
              : "Ya está en la web. Si necesitas un asesor, lo pides desde la publicación.")}
        </p>
        <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
          {nombre} · {ciudad}
        </span>
        {etapa === "publicado" && exclusivo === "si" && (
          <Badge variant="info">Destacado</Badge>
        )}
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl">Qué sigue</h2>
          <ol aria-label="Estado de la publicación" className="flex flex-col">
            {pasos.map(([t, d], k) => {
              const hecho = k < actual
              const ahora = k === actual
              return (
                <li
                  key={t}
                  aria-current={ahora ? "step" : undefined}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {k < pasos.length - 1 && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-10 bottom-0.5 left-[18px] w-[3px] rounded bg-border",
                        hecho && "bg-success"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "z-10 flex size-[38px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-border bg-background font-bold text-secondary",
                      hecho && "border-success bg-success text-background",
                      ahora &&
                        "border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_rgb(26_28_30/0.12)]"
                    )}
                  >
                    {hecho ? (
                      <Check aria-hidden className="size-4" strokeWidth={3} />
                    ) : (
                      k + 1
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5 pt-1.5">
                    <b
                      className={cn(
                        !hecho && !ahora && "text-muted-foreground"
                      )}
                    >
                      {t}
                    </b>
                    <span className="text-muted-foreground">{d}</span>
                  </div>
                </li>
              )
            })}
          </ol>
        </Card>

        <Card className="gap-4">
          {etapa === "validando" && (
            <>
              <h2 className="text-xl">Validación automática</h2>
              <ul aria-live="polite" className="flex flex-col">
                {revisiones.map((t, k) => (
                  <li
                    key={t}
                    className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                  >
                    <span
                      className={cn(k >= listas && "text-muted-foreground")}
                    >
                      {t}
                    </span>
                    {k < listas ? (
                      <Check
                        aria-hidden
                        className="size-4 text-success"
                        strokeWidth={3}
                      />
                    ) : (
                      <LoaderCircle
                        aria-hidden
                        className="size-4 animate-spin"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}

          {(etapa === "contrato" || etapa === "firmas") && (
            <>
              <h2 className="text-xl">Contrato de corretaje</h2>
              <dl className="flex flex-col">
                {[
                  ["Duración", `${MESES_CONTRATO} meses`],
                  ["Comisión", `${pct(porcentaje)} % · ${formatCOP(c.base)}`],
                  [`IVA (${pct(IVA)} %)`, `${formatCOP(c.iva)} · aparte`],
                  ["Se cobra", "Al firmar la escritura de venta"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-wrap justify-between gap-x-4 border-t border-border py-2.5 first:border-t-0"
                  >
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              {etapa === "contrato" && (
                <>
                  <Exclusividad valor={exclusivo} onChange={setExclusivo} />
                  <p className="text-[14px] text-muted-foreground">
                    Firman: tú
                    {otrosDuenos.length > 0 && `, ${otrosDuenos.join(", ")}`}.
                    Tienes 5 días hábiles.
                  </p>
                  <Button
                    onClick={() =>
                      conIdentidad(() =>
                        setEtapa(otrosDuenos.length ? "firmas" : "publicado")
                      )
                    }
                  >
                    Firmar contrato
                  </Button>
                </>
              )}
              {etapa === "firmas" && (
                <>
                  <ul className="flex flex-col">
                    {["Tú", ...otrosDuenos].map((n, k) => (
                      <li
                        key={n}
                        className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                      >
                        {n}
                        <span
                          className={cn(
                            "font-semibold",
                            k === 0 && "text-success"
                          )}
                        >
                          {k === 0 ? "Firmó" : "Pendiente"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="outline"
                    onClick={() => setEtapa("publicado")}
                  >
                    Demostración: simular que firmaron
                  </Button>
                  <button
                    type="button"
                    onClick={() => setEtapa("vencido")}
                    className="w-fit cursor-pointer text-left text-sm text-muted-foreground underline"
                  >
                    Demostración: simular que pasaron 5 días hábiles sin firma
                  </button>
                </>
              )}
            </>
          )}

          {etapa === "vencido" && (
            <>
              <h2 className="text-xl">Qué puedes hacer</h2>
              <p>
                Generamos el contrato de nuevo con la misma comisión y las
                mismas condiciones, y se lo enviamos otra vez a los dueños.
              </p>
              <div className="flex flex-wrap gap-3 max-sm:flex-col">
                <Button onClick={() => setEtapa("contrato")}>
                  Generar el contrato de nuevo
                </Button>
                <ContactAdvisorButton />
              </div>
            </>
          )}

          {etapa === "publicado" && (
            <>
              <h2 className="text-xl">Mientras tanto</h2>
              <ul className="flex flex-col">
                {[
                  "Te avisamos por correo y WhatsApp",
                  "Las visitas y ofertas llegan a tu cuenta",
                  ...(fotos
                    ? [
                        `Sesión de fotos ${textoSesion(fotos)}: te escribimos para acordar el día`,
                      ]
                    : []),
                  ...(exclusivo === "si"
                    ? ["Sale de primero en la búsqueda; no lo vendas por fuera"]
                    : []),
                  `El contrato vence en ${MESES_CONTRATO} meses; te avisamos antes para renovarlo`,
                ].map((t) => (
                  <li
                    key={t}
                    className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
                  >
                    {t}
                    <Check
                      aria-hidden
                      className="size-4 text-success"
                      strokeWidth={3}
                    />
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
                <Link href="/plataforma/vender" className={buttonVariants()}>
                  Ver mis inmuebles
                </Link>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "cursor-pointer"
                  )}
                >
                  {proyecto ? "Crear otro proyecto" : "Crear otro inmueble"}
                </button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
