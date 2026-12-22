"use client"

import Link from "@/components/site/link"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import {
  BackLink,
  Banner,
  Note,
  OfertableCard,
  PageHead,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { guardarMarca, useMarcas } from "@/lib/avance"
import { formatCOP } from "@/lib/format"
import type { Ofertable } from "@/lib/ofertas"
import {
  PLAN,
  leerUnidad,
  montos,
  type EstadoUnidad,
} from "@/lib/proyecto-compra"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

/** Compra de una unidad de proyecto: separación → contrato → cuotas → costos → entrega. */
export function CompraProyecto({ o }: { o: Ofertable }) {
  const marcas = useMarcas()
  const m = (k: string) => `pr:${o.id}:${k}`
  const tiene = (k: string) => marcas.includes(m(k))
  const unidadGuardada = leerUnidad(o.id)
  const t0 = o.tipologias?.[0]
  const unidad = unidadGuardada ?? {
    nombre: t0?.name ?? "Unidad",
    precio: t0?.price ?? o.price,
  }
  const v = montos(unidad.precio)

  const ocupada = tiene("ocupada")
  const separacionVencida = tiene("sep-vence")
  const separada = tiene("sep") && !separacionVencida
  const contratoVencido = tiene("contrato-vence")
  const firmado = tiene("contrato") && separada && !contratoVencido
  const pagadas = Array.from({ length: PLAN.cuotas }, (_, k) => k + 1).filter(
    (k) => tiene(`cuota-${k}`)
  ).length
  const cuotasListas = pagadas >= PLAN.cuotas
  const mora = tiene(`mora30-${pagadas}`)
    ? 30
    : tiene(`mora15-${pagadas}`)
      ? 15
      : tiene(`mora5-${pagadas}`)
        ? 5
        : 0
  const costos = tiene("costos")
  const entregada = tiene("entregada")

  const estado: EstadoUnidad = entregada
    ? "Entregada"
    : costos
      ? "Costos validados"
      : firmado
        ? mora > 0
          ? "En mora"
          : "Al día"
        : separada
          ? "Separada"
          : "Disponible"

  /* La compra se cerró: no se separó a tiempo, no se firmó o la mora llegó a 30 días. */
  const detenida = separacionVencida
    ? {
        titulo: "La unidad volvió a estar disponible",
        texto:
          "No pagaste la separación en 3 días hábiles. No se te cobró nada y puedes separar otra unidad.",
      }
    : contratoVencido
      ? {
          titulo: "Se devuelve tu separación",
          texto: `No firmaste el contrato en 5 días hábiles. La separación de ${formatCOP(v.separacion)} se devuelve según el contrato del proyecto.`,
        }
      : null

  if (detenida)
    return (
      <>
        <PageHead
          title={detenida.titulo}
          subtitle={`${o.name} · ${unidad.nombre}`}
          actions={
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          }
        />
        <Banner tone="warn" title={detenida.titulo}>
          {detenida.texto}
        </Banner>
        <div className="flex flex-wrap gap-3 max-sm:flex-col">
          <Link href={`/proyectos/${o.id}`} className={buttonVariants()}>
            Ver otras unidades
          </Link>
          <ContactAdvisorButton />
        </div>
      </>
    )

  return (
    <>
      <PageHead
        title={`Comprar en ${o.name}`}
        subtitle={`${unidad.nombre} · ${formatCOP(unidad.precio)}`}
        actions={
          <>
            <Badge variant={estado === "En mora" ? "info" : "success"}>
              {estado}
            </Badge>
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />

      {ocupada && (
        <Banner tone="warn" title="Esta unidad ya está separada">
          Otra persona la separó antes. Puedes elegir otra unidad del proyecto o
          pedir que te avisemos si se libera.
        </Banner>
      )}
      {mora >= 30 ? (
        <Banner tone="warn" title="30 días en mora">
          Con tu asesor armas un nuevo plan de pagos o se cierra la compra según
          el contrato del proyecto.
        </Banner>
      ) : mora > 0 ? (
        <Banner tone="warn" title={`Cuota en mora hace ${mora} días`}>
          Te avisamos al vencer, a los 5 y a los 15 días. Si llega a 30, armas
          un nuevo plan con tu asesor o se cierra la compra.
        </Banner>
      ) : null}
      {tiene("retraso") && !entregada && (
        <Banner tone="info" title="La constructora cambió la fecha de entrega">
          La obra tiene un retraso. Te avisamos y se aplica lo que dice el
          contrato del proyecto.
        </Banner>
      )}
      {entregada && (
        <Banner tone="ok" title="Recibiste tu unidad">
          Se firmó la escritura, quedó el registro a tu nombre y la entrega con
          acta firmada.
        </Banner>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Card className="gap-4">
            <h2 className="text-[24px]">
              {!separada
                ? "1. Separa tu unidad"
                : !firmado
                  ? "2. Firma el contrato"
                  : !cuotasListas && !costos
                    ? "3. Cuota inicial"
                    : !costos
                      ? "4. Costos y cobros"
                      : "5. Entrega"}
            </h2>

            {!separada && (
              <>
                <p>
                  Tienes 3 días hábiles para pagar la separación. El dinero va a
                  la fiducia del proyecto y solo bloquea esta unidad; el
                  proyecto sigue publicado.
                </p>
                <Rows
                  items={[
                    ["Unidad", unidad.nombre],
                    ["Separación (2 %)", formatCOP(v.separacion)],
                    [
                      `Cuota inicial (${Math.round(PLAN.cuotaInicial * 100)} % menos la separación)`,
                      `${PLAN.cuotas} cuotas de ${formatCOP(v.cuota)}`,
                    ],
                    ["Al entregar (70 %)", formatCOP(v.entrega)],
                  ]}
                />
                <div className="flex flex-wrap gap-3 max-sm:flex-col">
                  <Button
                    disabled={ocupada}
                    onClick={() => conIdentidad(() => guardarMarca(m("sep")))}
                  >
                    Pagar la separación
                  </Button>
                  <ContactAdvisorButton />
                </div>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("ocupada"))}
                >
                  Demostración: simular que otra persona separó la unidad
                </button>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("sep-vence"))}
                >
                  Demostración: simular que venció el plazo
                </button>
              </>
            )}

            {separada && !firmado && (
              <>
                <p>
                  La unidad quedó separada con {formatCOP(v.separacion)}. Firma
                  el contrato de la constructora con firma digital: tienes 5
                  días hábiles.
                </p>
                <div className="flex flex-wrap gap-3 max-sm:flex-col">
                  <Button
                    onClick={() =>
                      conIdentidad(() => guardarMarca(m("contrato")))
                    }
                  >
                    Firmar el contrato
                  </Button>
                  <ContactAdvisorButton />
                </div>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("contrato-vence"))}
                >
                  Demostración: simular que venció el plazo
                </button>
              </>
            )}

            {firmado && !costos && (
              <>
                <p>
                  Pagas la cuota inicial en {PLAN.cuotas} cuotas de{" "}
                  {formatCOP(v.cuota)}. Cada una se cobra y se recuerda
                  automáticamente. Llevas <b>{pagadas}</b> de {PLAN.cuotas}.
                </p>
                {!cuotasListas && (
                  <div className="flex flex-wrap gap-3 max-sm:flex-col">
                    <Button
                      onClick={() => {
                        guardarMarca(m(`cuota-${pagadas + 1}`))
                      }}
                    >
                      Pagar la cuota {pagadas + 1}
                    </Button>
                    <Link
                      href="/financiacion"
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Pedir mi crédito
                    </Link>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  {[5, 15, 30].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={demo}
                      onClick={() => guardarMarca(m(`mora${d}-${pagadas}`))}
                    >
                      Demostración: simular {d} días en mora
                    </button>
                  ))}
                  <button
                    type="button"
                    className={demo}
                    onClick={() => guardarMarca(m("costos"))}
                  >
                    Demostración: simular que el asesor validó los costos
                  </button>
                </div>
              </>
            )}

            {costos && !entregada && (
              <>
                <p>
                  El asesor validó los costos y cobros (es obligatorio). La
                  escritura, el registro y la entrega llegan cuando la obra
                  termine; la constructora te informa el avance.
                </p>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("retraso"))}
                >
                  Demostración: simular un retraso de obra
                </button>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("entregada"))}
                >
                  Demostración: simular la entrega
                </button>
              </>
            )}
          </Card>

          <Card className="gap-3">
            <h3 className="text-2xl">Tu avance</h3>
            <Timeline
              items={[
                {
                  state: separada ? "done" : "now",
                  title: "Unidad separada",
                  text: separada
                    ? "Con la fiducia del proyecto"
                    : "Pagas la separación",
                },
                {
                  state: firmado ? "done" : separada ? "now" : "todo",
                  title: "Contrato firmado",
                  text: "Contrato de la constructora",
                },
                {
                  state:
                    costos || cuotasListas ? "done" : firmado ? "now" : "todo",
                  title:
                    mora > 0
                      ? "Cuota inicial · en mora"
                      : "Cuota inicial al día",
                  text: `${pagadas} de ${PLAN.cuotas} cuotas pagadas`,
                },
                {
                  state: costos ? "done" : "todo",
                  title: "Costos validados",
                  text: "Obligatorio, con tu asesor",
                },
                {
                  state: entregada ? "done" : "todo",
                  title: "Entregada",
                  text: "Cuando la obra termina",
                },
              ]}
            />
          </Card>
        </div>
        <aside className="flex flex-col gap-5">
          <OfertableCard o={o} extra={[["Tu unidad", unidad.nombre]]} />
          <Note title="Si necesitas crédito">
            Se pide antes de la entrega. Si te lo niegan, buscas otra entidad o
            se cierra según el contrato del proyecto.
          </Note>
        </aside>
      </div>
    </>
  )
}
