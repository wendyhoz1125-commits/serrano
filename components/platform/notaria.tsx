"use client"

import { FileText } from "lucide-react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import {
  EstadoBadge,
  BackLink,
  Banner,
  DocRow,
  Firmante,
  Note,
  OfertableCard,
  PageHead,
  ResultCard,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import Link from "@/components/site/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  guardarMarca,
  marcaPago,
  useMarcas,
  useOfertaConAvance,
} from "@/lib/avance"
import { NOTARIA, giroAlVendedor, liquidacion, type Cierre } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"
import { marcaFirmaVendedor } from "@/components/platform/firma-vendedor"

const demo =
  "w-fit cursor-pointer text-sm text-muted-foreground underline max-sm:self-center"

/** Respuesta a la cita: confirmar que se asiste o pedir otra fecha. */
function useCita(marca: string) {
  const marcas = useMarcas()
  const confirmada = marcas.includes(marca)
  const reprogramada = marcas.includes(`${marca}:r1`)
  const desiste = marcas.includes(`${marca}:r2`)
  return {
    confirmada,
    reprogramada: reprogramada && !confirmada && !desiste,
    desiste: desiste && !confirmada,
    confirmar: () => guardarMarca(marca),
    /** Se reprograma una sola vez; a la segunda es desistimiento. */
    pedirOtraFecha: () =>
      guardarMarca(reprogramada ? `${marca}:r2` : `${marca}:r1`),
  }
}

type CitaEstado = ReturnType<typeof useCita>

function AvisoCita({ cita }: { cita: CitaEstado }) {
  if (cita.confirmada)
    return (
      <Banner tone="ok" title="Confirmaste tu asistencia">
        Tu asesor te acompaña en la notaría.
      </Banner>
    )
  if (cita.desiste)
    return (
      <Banner tone="warn" title="Es la segunda reprogramación">
        La cita solo se reprograma una vez. A la segunda se toma como
        desistimiento de quien no asiste, y tu asesor te explica cómo sigue.
      </Banner>
    )
  if (cita.reprogramada)
    return (
      <Banner tone="info" title="Reprogramaste la cita">
        Tu asesor la coordina con la notaría y te avisa. Solo se reprograma una
        vez: si pides otra fecha, cuenta como desistimiento.
      </Banner>
    )
  return null
}

function BotonesCita({ cita }: { cita: CitaEstado }) {
  if (cita.confirmada || cita.desiste) return null
  return (
    <div className="flex flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
      <Button variant="outline" onClick={cita.pedirOtraFecha}>
        Pedir otra fecha
      </Button>
      <Button onClick={cita.confirmar}>Confirmar que asisto</Button>
    </div>
  )
}

/** Comprador: con el saldo pagado, la cita para firmar las escrituras en persona. */
export function CitaNotaria({ c }: { c: Cierre }) {
  const o = useOfertaConAvance(c.oferta)
  const cita = useCita(`${c.oferta.id}:asisto`)
  if (o.escriturado) return <EscriturasFirmadas c={c} />

  return (
    <>
      <PageHead
        title="Cita en la notaría"
        subtitle={`Escrituras · ${c.item.name}`}
        actions={
          <>
            <EstadoBadge estado="aceptada" />
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />

      <AvisoCita cita={cita} />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-5">
          <div>
            <h2 className="text-2xl">
              {NOTARIA.citaComprador}, {NOTARIA.hora}
            </h2>
            <p className="text-[14px]">
              Las escrituras se firman en persona. Con esa firma el inmueble
              pasa a tu nombre, una vez registrado.
            </p>
          </div>
          <Rows
            items={[
              ["Notaría", NOTARIA.nombre],
              ["Dirección", NOTARIA.direccion],
              ["Te acompaña", "Tu asesor de Serrano"],
            ]}
          />
          <DocRow
            archivo="Escritura de compraventa.pdf"
            detalle="18 páginas · borrador revisado por la notaría"
          />
          <Note title="Lleva a la cita">
            Tu cédula original y el comprobante del saldo. Si usas crédito, la
            carta del banco.
          </Note>
          <div className="flex flex-col gap-2.5">
            <b>Quiénes firman</b>
            <Firmante
              ini="CR"
              nombre="Camila Rodríguez"
              rol="Compradora · tú"
              estado="cita"
              cuando="Firma en persona"
            />
            <Firmante
              ini="ET"
              nombre="Edgar Torres"
              rol="Vendedor"
              estado="cita"
              cuando="Firma en persona"
            />
            <Firmante
              ini="NT"
              nombre="Notaría"
              rol="Autoriza la escritura"
              estado="espera"
              cuando="Después de ustedes"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
            <ContactAdvisorButton />
            <BotonesCita cita={cita} />
          </div>
          <Link
            href={`/plataforma/cierre/${c.oferta.id}/firmadas`}
            onClick={() => guardarMarca(marcaPago(c.oferta.id, "escrituras"))}
            className={demo}
          >
            Demostración: simular que ya firmaron en la notaría
          </Link>
        </Card>

        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={c.item}
            extra={[
              ["Precio acordado", formatCOP(c.acordado)],
              ["Apartado (1 %)", `${formatCOP(c.apartado)} ✓`],
              ["10 % pagado", `${formatCOP(c.primerPago)} ✓`],
              ["Saldo (89 %)", `${formatCOP(c.saldo)} ✓`],
            ]}
          />
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Cómo sigue</h3>
            <Timeline
              items={[
                {
                  state: "done",
                  title: "Pagas el saldo",
                  text: "Aprobado el 23 de diciembre",
                },
                {
                  state: "now",
                  title: "Firman en la notaría",
                  text: NOTARIA.citaComprador,
                },
                {
                  state: "todo",
                  title: "Registro a tu nombre",
                  text: "Suele tardar unos días",
                },
                {
                  state: "todo",
                  title: "Entrega",
                  text: "El asesor la coordina",
                },
              ]}
            />
          </Card>
        </aside>
      </div>
    </>
  )
}

/** Comprador: escrituras ya firmadas en la notaría. */
export function EscriturasFirmadas({ c }: { c: Cierre }) {
  return (
    <>
      <PageHead
        title="Escrituras firmadas"
        subtitle={`${c.item.name} · ${c.item.city}`}
        actions={
          <>
            <EstadoBadge estado="comprada" />
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />
      <ResultCard
        title="Firmaron las escrituras en la notaría"
        chip={`Firmadas el ${NOTARIA.citaComprador} de 2026`}
      >
        La notaría autorizó el documento; tu saldo de {formatCOP(c.saldo)} ya
        estaba pagado. <b>Ahora falta registrar el inmueble a tu nombre.</b>
      </ResultCard>
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <h3 className="text-2xl">Tus documentos</h3>
          {[
            [
              "Escritura de compraventa firmada.pdf",
              "Con la firma de las tres partes",
            ],
            [
              "Promesa de compraventa firmada.pdf",
              "Firmada el 12 de noviembre, con el pago del 10 %",
            ],
            ["Comprobante del saldo.pdf", "Referencia SR-20261223-0187"],
          ].map(([n, d]) => (
            <div
              key={n}
              className="flex items-center gap-3 border-t border-border pt-3 first:border-t-0 first:pt-0"
            >
              <FileText aria-hidden className="size-5 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col">
                <b>{n}</b>
                <span className="text-[14px] text-muted-foreground">{d}</span>
              </div>
              <Button variant="outline" size="sm">
                Descargar
              </Button>
            </div>
          ))}
        </Card>
        <Card>
          <h3 className="text-2xl">Lo que sigue</h3>
          <Timeline
            items={[
              {
                state: "done",
                title: "Escrituras firmadas",
                text: NOTARIA.citaComprador,
              },
              {
                state: "now",
                title: "Registro del inmueble",
                text: "Se hace a tu nombre, suele tardar unos días",
              },
              {
                state: "todo",
                title: "Entrega",
                text: "El asesor coordina la entrega",
              },
            ]}
          />
          <div>
            <ContactAdvisorButton variant="default" />
          </div>
        </Card>
      </div>
      <CierreFinal c={c} />
    </>
  )
}

/** Después de firmar: registro, desembolso del crédito (si hay) y giro al vendedor con la entrega. */
function CierreFinal({ c }: { c: Cierre }) {
  const marcas = useMarcas()
  const id = c.oferta.id
  const devuelto = marcas.includes(`${id}:registro-devuelto`)
  const registrada = marcas.includes(`${id}:registrada`)
  const credito = c.oferta.pago !== "contado"
  const desembolsado = marcas.includes(`${id}:desembolsado`)
  const entregado = marcas.includes(`${id}:entregado`)
  const f = liquidacion(c)
  const fila = (k: number) => formatCOP(f[k].valor ?? 0)

  if (entregado)
    return (
      <>
        <Banner tone="ok" title="Vendido: entregaron el inmueble">
          La fiduciaria descontó la comisión y el IVA, y giró el resto al
          vendedor. La entrega quedó con acta firmada. Avisamos a ambos.
        </Banner>
        <Card>
          <h3 className="text-2xl">Cómo se giró el dinero</h3>
          <Rows
            items={[
              ["Precio", formatCOP(c.acordado)],
              ["Comisión de Serrano (5 %)", `− ${fila(1)}`],
              ["IVA de la comisión", `− ${fila(2)}`],
              ["Retención en la fuente", `− ${fila(5)}`],
              ["Girado al vendedor", formatCOP(giroAlVendedor(c))],
            ]}
          />
        </Card>
      </>
    )

  const paso = !registrada
    ? devuelto
      ? "El registro devolvió el trámite"
      : "En registro"
    : credito && !desembolsado
      ? "Esperando el desembolso del crédito"
      : "Giro y entrega"
  const texto = !registrada
    ? devuelto
      ? "La oficina de registro lo devolvió. El asesor corrige y lo presenta otra vez."
      : "Se pide un certificado nuevo con el comprador como dueño."
    : credito && !desembolsado
      ? "El banco gira el crédito directo al vendedor tras el registro. El asesor lo confirma con soporte; si no llega, avisamos al banco y al comprador y no se entrega."
      : "La fiduciaria descuenta la comisión y el IVA, gira el resto al vendedor y se entrega con acta firmada."

  return (
    <Card>
      <h3 className="text-2xl">{paso}</h3>
      <p>{texto}</p>
      {!registrada && !devuelto && (
        <button
          type="button"
          className={demo}
          onClick={() => guardarMarca(`${id}:registro-devuelto`)}
        >
          Demostración: simular que el registro devuelve el trámite
        </button>
      )}
      {!registrada && (
        <button
          type="button"
          className={demo}
          onClick={() => guardarMarca(`${id}:registrada`)}
        >
          Demostración: simular que quedó registrada
        </button>
      )}
      {registrada && credito && !desembolsado && (
        <button
          type="button"
          className={demo}
          onClick={() => guardarMarca(`${id}:desembolsado`)}
        >
          Demostración: simular que el banco desembolsó el crédito
        </button>
      )}
      {registrada && (!credito || desembolsado) && (
        <button
          type="button"
          className={demo}
          onClick={() => guardarMarca(`${id}:entregado`)}
        >
          Demostración: simular el giro y la entrega con acta
        </button>
      )}
    </Card>
  )
}

/** Vendedor: la cita para firmar en la notaría y, cuando ya firmaron, el aviso. */
export function NotariaVendedor({
  ofertaId,
  proyecto,
}: {
  ofertaId: string
  proyecto: boolean
}) {
  const marca = marcaFirmaVendedor(ofertaId, 4)
  const firmadas = useMarcas().includes(marca)
  const cita = useCita(`vendedor:${ofertaId}:asisto`)

  if (firmadas) {
    return (
      <Banner tone="ok" title="Escrituras firmadas en la notaría">
        El saldo se pagó antes de la cita. Coordina con tu asesor la entrega{" "}
        {proyecto ? "de la unidad" : "del inmueble"}.
      </Banner>
    )
  }

  return (
    <Card className="gap-4">
      <div>
        <h2 className="text-2xl">Te toca: firmar en la notaría</h2>
        <p className="text-[14px]">
          Las escrituras se firman en persona. El comprador paga el saldo antes
          de la cita.
        </p>
      </div>
      <Rows
        items={[
          ["Fecha y hora", `${NOTARIA.citaVendedor}, ${NOTARIA.hora}`],
          ["Notaría", NOTARIA.nombre],
          ["Dirección", NOTARIA.direccion],
          ["Saldo del comprador", "Pendiente"],
        ]}
      />
      <DocRow
        archivo="Escritura de compraventa.pdf"
        detalle="18 páginas · borrador revisado por la notaría"
      />
      <Note title="Lleva a la cita">
        Tu cédula original, el certificado de tradición y los paz y salvos. Tu
        asesor confirma la lista.
      </Note>
      <AvisoCita cita={cita} />
      {!cita.confirmada && (
        <div className="border-t border-border pt-5">
          <BotonesCita cita={cita} />
        </div>
      )}
      <button
        type="button"
        onClick={() => guardarMarca(marca)}
        className={demo}
      >
        Demostración: simular que ya firmaron en la notaría
      </button>
    </Card>
  )
}
