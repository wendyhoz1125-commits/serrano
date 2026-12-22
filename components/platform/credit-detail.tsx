"use client"

import Link from "@/components/site/link"
import { Check, CircleX, Info, TriangleAlert } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { DesistirDialog } from "@/components/platform/desistir-dialog"
import { DocumentoCredito } from "@/components/platform/documento-credito"
import {
  BackLink,
  Banner,
  Note,
  PageHead,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  aceptarOpcion,
  desistirCredito,
  esActivaCredito,
  estadoCredito,
  etapasCredito,
  motivosDesistirCredito,
  revisarDocumento,
  useSolicitudes,
  type SolicitudCredito,
} from "@/lib/creditos"
import { guardarMarca, useMarcas } from "@/lib/avance"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

const terminada = (s: SolicitudCredito) =>
  s.estado === "cerrada" || s.estado === "no_aprobada"

function linea(
  s: SolicitudCredito,
  k: number
): "done" | "now" | "alert" | "todo" {
  if (k + 1 < s.etapa) return "done"
  if (k + 1 === s.etapa) return terminada(s) ? "alert" : "now"
  return "todo"
}

function textoEtapa(s: SolicitudCredito, k: number, reenviada: boolean) {
  const e = linea(s, k)
  if (k === 0)
    return `Enviaste tu solicitud ${s.enviada === "hoy" ? "hoy" : `el ${s.enviada}`}.`
  if (terminada(s) && e === "todo") return "No aplica."
  if (s.estado === "cerrada" && e === "alert")
    return `Cerrada ${s.cierre?.fecha === "hoy" ? "hoy" : `el ${s.cierre?.fecha ?? ""}`}: desististe.`
  if (s.estado === "no_aprobada" && e === "alert")
    return `Rechazada el ${s.respuesta?.fecha ?? ""}.`
  if (k === 1)
    return e === "done"
      ? "Tu asesor la gestionó con las entidades."
      : s.estado === "cambios" && !reenviada
        ? "En pausa: faltan los cambios que te pedimos."
        : "Tus documentos ya pasaron la revisión. Tu asesor te contacta en 2 días hábiles y pide opciones a varias entidades."
  if (k === 2)
    return e === "todo"
      ? "Verás las opciones que consiga tu asesor."
      : s.estado === "cerrada"
        ? "La solicitud se cerró."
        : e === "now"
          ? "Compara las opciones y elige una."
          : "Recibiste opciones de varias entidades."
  return e === "todo"
    ? "Eliges una opción y aceptas sus condiciones."
    : `Aceptaste el crédito con ${s.elegida?.entidad ?? "la entidad"}.`
}

function Detalle({ s }: { s: SolicitudCredito }) {
  const [listos, setListos] = useState<string[]>([])
  const [reenviada, setReenviada] = useState(false)
  const [desistir, setDesistir] = useState(false)
  const [noAcepto, setNoAcepto] = useState(false)
  const marcas = useMarcas()
  const m = (k: string) => `cr:${s.id}:${k}`
  const acepta = !!s.elegida
  const [opcion, setOpcion] = useState<number | null>(null)
  const [subido, setSubido] = useState<Record<string, string>>({})
  const [malo, setMalo] = useState<Record<string, string>>({})
  const vencida = marcas.includes(m("vence"))
  const otra = marcas.includes(m("otra"))
  const rechazos = marcas.includes(m("rech2"))
    ? 2
    : marcas.includes(m("rech1"))
      ? 1
      : 0
  const desembolsada = s.estado === "desembolsada"
  const cambios = s.estado === "cambios" && !reenviada ? (s.cambios ?? []) : []
  const todosListos =
    cambios.length > 0 && cambios.every((c) => listos.includes(c.id))
  const badge = reenviada ? estadoCredito.estudio : estadoCredito[s.estado]

  return (
    <>
      <PageHead
        title={s.titulo}
        subtitle={`${s.id} · ${s.detalle.split(" · ")[0]}`}
        actions={
          <BackLink href="/plataforma/creditos">Mis solicitudes</BackLink>
        }
      />
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          {reenviada && (
            <Note title="Reenviamos tu solicitud al estudio">
              Te avisamos por aquí y por correo cuando haya una respuesta.
            </Note>
          )}
          {desembolsada && (
            <Banner tone="ok" title="El banco desembolsó tu crédito">
              Lo giró directo al vendedor después del registro de la escritura.
              Tu asesor lo confirmó con soporte.
            </Banner>
          )}
          {otra && s.estado === "no_aprobada" && (
            <Note title="Pedimos el crédito a otra entidad">
              Tu asesor la gestiona y registra la respuesta. Te avisamos por
              aquí y por correo.
            </Note>
          )}
          {s.estado === "aprobada" && !acepta && s.opciones && (
            <Card className="gap-5 border-l-4 border-l-primary p-5">
              <div className="flex items-start gap-3">
                <Check aria-hidden className="mt-1 size-5 shrink-0" />
                <div>
                  <h2 className="text-xl">Elige tu crédito</h2>
                  <p className="text-muted-foreground">
                    Tu asesor consiguió {s.opciones.length} opciones. Valen
                    hasta el {s.vigencia}.
                  </p>
                </div>
              </div>
              <div
                role="radiogroup"
                aria-label="Opciones de crédito"
                className="grid gap-3 md:grid-cols-3"
              >
                {s.opciones.map((x, i) => (
                  <label
                    key={x.entidad}
                    className={cn(
                      "flex cursor-pointer flex-col gap-2 rounded-xl border border-border p-4 focus-within:ring-3 focus-within:ring-ring/50 hover:border-primary",
                      opcion === i && "border-primary bg-accent",
                      vencida && "pointer-events-none opacity-50"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="opcion-credito"
                        checked={opcion === i}
                        disabled={vencida}
                        onChange={() => setOpcion(i)}
                        className="size-4 shrink-0 accent-primary"
                      />
                      <b className="text-lg">{x.entidad}</b>
                    </span>
                    <span>
                      <b className="block text-xl">{formatCOP(x.cuota)}</b>
                      <span className="text-[14px] text-muted-foreground">
                        cuota aproximada al mes
                      </span>
                    </span>
                    <span className="text-[14px]">
                      {x.tasa} · {x.plazo} años
                    </span>
                  </label>
                ))}
              </div>
              {opcion !== null && !vencida && (
                <Rows
                  items={[
                    ["Entidad", s.opciones[opcion].entidad],
                    ["Monto", formatCOP(s.opciones[opcion].monto)],
                    ["Tasa", s.opciones[opcion].tasa],
                    ["Plazo", `${s.opciones[opcion].plazo} años`],
                    ["Vale hasta", s.vigencia],
                  ]}
                />
              )}
              {vencida && (
                <p role="alert" className="text-[14px] text-destructive">
                  La aprobación venció. Pídele a tu asesor que la renueve con la
                  entidad.
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  disabled={vencida}
                  onClick={() => setNoAcepto(true)}
                >
                  No acepto ninguna
                </Button>
                <Button
                  disabled={vencida || opcion === null}
                  onClick={() => aceptarOpcion(s.id, opcion!)}
                >
                  Aceptar las condiciones
                </Button>
              </div>
              {!vencida && (
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("vence"))}
                >
                  Demostración: simular que la aprobación venció
                </button>
              )}
            </Card>
          )}
          {s.estado === "aprobada" && s.elegida && (
            <Card className="gap-4 border-l-4 border-l-primary p-5">
              <div className="flex items-start gap-3">
                <Check aria-hidden className="mt-1 size-5 shrink-0" />
                <div>
                  <h2 className="text-xl">
                    Aceptaste el crédito con {s.elegida.entidad}
                  </h2>
                  <p className="text-muted-foreground">
                    {s.compra
                      ? `Quedó unido a ${s.compra.nombre}. El banco lo gira al vendedor después del registro, y lo ves en el cierre de tu compra.`
                      : "Cuando compres, se une a tu compra."}
                  </p>
                </div>
              </div>
              <Rows
                items={[
                  ["Monto", formatCOP(s.elegida.monto)],
                  ["Tasa", s.elegida.tasa],
                  ["Plazo", `${s.elegida.plazo} años`],
                  ["Cuota aproximada", `${formatCOP(s.elegida.cuota)} al mes`],
                  ["Vale hasta", s.vigencia],
                ]}
              />
              {s.compra ? (
                <Link
                  href={s.compra.href}
                  className={cn(buttonVariants(), "w-fit max-sm:w-full")}
                >
                  Volver a mi compra
                </Link>
              ) : (
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("desembolsado"))}
                >
                  Demostración: simular el desembolso del banco
                </button>
              )}
            </Card>
          )}
          {cambios.length > 0 && rechazos >= 2 && (
            <Banner tone="warn" title="Ya van 2 rechazos de documentos">
              Un asesor te ayuda con los documentos: escríbele y lo resuelven
              juntos.
            </Banner>
          )}
          {cambios.length > 0 && (
            <Card
              role="alert"
              className="gap-4 border-l-4 border-l-destructive p-5"
            >
              <div className="flex items-start gap-3">
                <TriangleAlert
                  aria-hidden
                  className="mt-1 size-5 shrink-0 text-destructive"
                />
                <div>
                  <h2 className="text-xl">
                    Necesitamos{" "}
                    {cambios.length === 1
                      ? "un cambio"
                      : `${cambios.length} cambios`}
                  </h2>
                  <p className="text-muted-foreground">
                    Tu solicitud sigue en pausa hasta que los hagas.
                  </p>
                </div>
              </div>
              <ul className="flex flex-col">
                {cambios.map((c) => {
                  const hecho = listos.includes(c.id)
                  if (c.documento)
                    return (
                      <DocumentoCredito
                        key={c.id}
                        nombre={c.titulo}
                        detalle={c.nota}
                        archivo={subido[c.id]}
                        error={malo[c.id]}
                        rechazado={!!malo[c.id]}
                        onArchivo={(a) => {
                          const error = revisarDocumento(a) ?? ""
                          setMalo((x) => ({ ...x, [c.id]: error }))
                          setSubido((x) => ({ ...x, [c.id]: error ? "" : a }))
                          setListos((l) => [
                            ...l.filter((x) => x !== c.id),
                            ...(error ? [] : [c.id]),
                          ])
                          if (error)
                            guardarMarca(m(rechazos === 0 ? "rech1" : "rech2"))
                        }}
                      />
                    )
                  return (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3"
                    >
                      <div className="flex min-w-0 flex-1 basis-52 flex-col">
                        <b>{c.titulo}</b>
                        <span className="text-[14px] text-muted-foreground">
                          {c.nota}
                        </span>
                      </div>
                      <Button
                        variant={hecho ? "secondary" : "outline"}
                        onClick={() =>
                          setListos((l) =>
                            hecho ? l.filter((x) => x !== c.id) : [...l, c.id]
                          )
                        }
                      >
                        {hecho ? (
                          <>
                            <Check aria-hidden /> Listo
                          </>
                        ) : (
                          "Confirmar"
                        )}
                      </Button>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  disabled={!todosListos}
                  onClick={() => setReenviada(true)}
                >
                  Reenviar al estudio
                </Button>
              </div>
              {rechazos < 2 && (
                <button
                  type="button"
                  className="w-fit cursor-pointer text-left text-sm text-muted-foreground underline"
                  onClick={() =>
                    guardarMarca(m(rechazos === 0 ? "rech1" : "rech2"))
                  }
                >
                  Demostración: simular que la revisión rechaza otro documento
                </button>
              )}
            </Card>
          )}
          {s.estado === "no_aprobada" && s.respuesta && (
            <Card className="gap-4 border-l-4 border-l-secondary p-5">
              <div className="flex items-start gap-3">
                <CircleX aria-hidden className="mt-1 size-5 shrink-0" />
                <div>
                  <h2 className="text-xl">Tu solicitud no fue aprobada</h2>
                  <p className="text-muted-foreground">
                    La entidad financiera respondió el {s.respuesta.fecha}.
                  </p>
                </div>
              </div>
              <section className="rounded-xl border border-border px-4 py-3">
                <b>Motivo</b>
                <Rows
                  items={[
                    [
                      "Lo que pediste",
                      `${formatCOP(s.monto)} a ${s.plazo} años`,
                    ],
                    [
                      "Cuota estimada",
                      `${formatCOP(s.respuesta.cuota)} al mes`,
                    ],
                    [
                      "Lo que puedes pagar con tus ingresos",
                      `Hasta ${formatCOP(s.respuesta.capacidad)} al mes`,
                    ],
                  ]}
                />
              </section>
              <p>
                {s.respuesta.motivo}. Con tus ingresos actuales puedes pedir
                hasta <b>{formatCOP(s.respuesta.puedes)}</b>.
              </p>
              <h3 className="text-lg">Qué puedes hacer</h3>
              <ul className="flex flex-col">
                {[
                  [
                    "Pedir un monto menor",
                    `Hasta ${formatCOP(s.respuesta.puedes)}, con los mismos datos.`,
                    "Pedir de nuevo",
                  ],
                  [
                    "Sumar los ingresos de otra persona",
                    "Agrega un segundo solicitante en una solicitud nueva.",
                    "Empezar",
                  ],
                ].map(([t, d, b]) => (
                  <li
                    key={t}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3"
                  >
                    <div className="flex min-w-0 flex-col">
                      <b>{t}</b>
                      <span className="text-[14px] text-muted-foreground">
                        {d}
                      </span>
                    </div>
                    <Link
                      href={`/plataforma/creditos/nueva${s.compra ? `?compra=${s.compra.id}` : ""}`}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      {b}
                    </Link>
                  </li>
                ))}
                <li className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3">
                  <div className="flex min-w-0 flex-col">
                    <b>Intentar con otra entidad</b>
                    <span className="text-[14px] text-muted-foreground">
                      Tu asesor pide el mismo crédito a otro banco.
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    disabled={otra}
                    onClick={() => guardarMarca(m("otra"))}
                  >
                    {otra ? "Pedido ✓" : "Intentar"}
                  </Button>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3">
                  <div className="flex min-w-0 flex-col">
                    <b>Hablar con un asesor</b>
                    <span className="text-[14px] text-muted-foreground">
                      Te ayuda a ver qué otra opción te sirve.
                    </span>
                  </div>
                  <ContactAdvisorButton
                    detalle={`Solicitud de crédito ${s.id} no aprobada`}
                  />
                </li>
              </ul>
            </Card>
          )}
          {s.estado === "cerrada" && (
            <Card className="gap-4 border-l-4 border-l-secondary p-5">
              <div className="flex items-start gap-3">
                <Info aria-hidden className="mt-1 size-5 shrink-0" />
                <div>
                  <h2 className="text-xl">Cerraste esta solicitud</h2>
                  <p className="text-muted-foreground">
                    Ya no está en estudio y no se puede reabrir.
                  </p>
                </div>
              </div>
              {s.cierre && (
                <section className="rounded-xl border border-border px-4 py-3">
                  <b>Motivo del cierre</b>
                  <Rows
                    items={[
                      ["Quién la cerró", "Tú (desististe)"],
                      [
                        "Fecha",
                        s.cierre.fecha === "hoy" ? "Hoy" : s.cierre.fecha,
                      ],
                      ["Motivo que diste", s.cierre.motivo],
                    ]}
                  />
                </section>
              )}
              <p>
                Si cambias de opinión, puedes hacer una solicitud nueva cuando
                quieras.
              </p>
              <Link
                href="/plataforma/creditos/nueva"
                className={cn(buttonVariants(), "w-fit max-sm:w-full")}
              >
                Pedir otra vez
              </Link>
            </Card>
          )}
          <Card className="gap-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl">Estado de tu solicitud</h2>
              <Badge variant={badge.variante}>{badge.texto}</Badge>
            </div>
            <Timeline
              items={etapasCredito.map((t, k) => ({
                title: t,
                state:
                  k === 1 && s.estado === "cambios" && !reenviada
                    ? "alert"
                    : reenviada && k === 1
                      ? "now"
                      : linea(s, k),
                text: textoEtapa(s, k, reenviada),
              }))}
            />
            {s.estado === "estudio" && (
              <button
                type="button"
                className={demo}
                onClick={() => guardarMarca(m("opciones"))}
              >
                Demostración: simular que el asesor trajo las opciones
              </button>
            )}
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="gap-3 p-5">
            <h3 className="text-lg">Resumen</h3>
            <dl className="flex flex-col">
              {[
                ["Número", s.id],
                ["Monto", formatCOP(s.monto)],
                ["Plazo", `${s.plazo} años`],
                ["Enviada", s.enviada],
                ...(s.compra ? [["Compra", s.compra.nombre]] : []),
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-3 border-t border-border py-2 first:border-t-0"
                >
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="gap-3 p-5">
            <h3 className="text-lg">¿Dudas con tu solicitud?</h3>
            <ContactAdvisorButton
              detalle={`Solicitud de crédito ${s.id}`}
              className="w-full"
            />
          </Card>
          {esActivaCredito(s.estado) && !reenviada && (
            <Card className="gap-3 p-5">
              <h3 className="text-lg">¿Ya no necesitas este crédito?</h3>
              <p className="text-[14px] text-muted-foreground">
                Puedes desistir de la solicitud. Queda cerrada y no se puede
                reabrir.
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setDesistir(true)}
              >
                Desistir de la solicitud
              </Button>
            </Card>
          )}
        </aside>
      </div>
      <DesistirDialog
        open={noAcepto}
        onOpenChange={setNoAcepto}
        detalle={`${s.titulo} · ${s.id}`}
        texto="Si no aceptas ninguna opción, la solicitud se cierra con tu motivo. Puedes pedir otro crédito cuando quieras."
        motivos={motivosDesistirCredito}
        onConfirm={(mo) => desistirCredito(s.id, mo)}
      />
      <DesistirDialog
        open={desistir}
        onOpenChange={setDesistir}
        detalle={`${s.titulo} · ${s.id}`}
        texto="Dejamos de estudiarla y queda cerrada. No se puede reabrir: si cambias de opinión, haces una solicitud nueva."
        motivos={motivosDesistirCredito}
        onConfirm={(m) => desistirCredito(s.id, m)}
      />
    </>
  )
}

function Buscar() {
  const id = useSearchParams().get("id")
  const s = useSolicitudes().find((x) => x.id === id)
  if (!s)
    return (
      <>
        <PageHead
          title="No encontramos esta solicitud"
          actions={
            <BackLink href="/plataforma/creditos">Mis solicitudes</BackLink>
          }
        />
        <Card className="p-6">
          <p>
            Revisa el enlace o vuelve a tus solicitudes para abrirla desde la
            lista.
          </p>
        </Card>
      </>
    )
  return <Detalle key={s.id} s={s} />
}

export function CreditDetail() {
  return (
    <Suspense fallback={null}>
      <Buscar />
    </Suspense>
  )
}
