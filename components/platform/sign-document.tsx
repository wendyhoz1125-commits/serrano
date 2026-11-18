import Link from "@/components/site/link"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { FileText, ShieldCheck } from "lucide-react"

import {
  Avatar,
  BackLink,
  Banner,
  Note,
  OfertableCard,
  PageHead,
  ResultCard,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { Cierre } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"

type Tipo = "promesa" | "escrituras"

const textos = {
  promesa: {
    titulo: "Firmar la promesa y pagar el 10 %",
    subtitulo: "Promesa de compraventa",
    h2: "Promesa de compraventa",
    texto:
      "Es el documento donde comprador y dueño se comprometen a firmar las escrituras. Se firma de forma digital y, en el mismo proceso, pagas el 10 %.",
    archivo: "Promesa de compraventa.pdf",
    detalle: "12 páginas · preparado por el asesor de Serrano",
  },
  escrituras: {
    titulo: "Firmar las escrituras y pagar el saldo",
    subtitulo: "Escritura de compraventa",
    h2: "Escritura de compraventa",
    texto:
      "La escritura pública transfiere el inmueble a tu nombre. Se firma de forma digital, con la notaría, y en el mismo proceso pagas el saldo.",
    archivo: "Escritura de compraventa.pdf",
    detalle: "18 páginas · revisada por la notaría",
  },
} as const

function Firmante({
  ini,
  nombre,
  rol,
  estado,
  cuando,
}: {
  ini: string
  nombre: string
  rol: string
  estado: "pendiente" | "firmo" | "espera"
  cuando: string
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-border px-4 py-3">
      <Avatar initials={ini} />
      <div className="flex min-w-0 flex-1 flex-col">
        <b>{nombre}</b>
        <span className="text-[14px] text-muted-foreground">{rol}</span>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Badge
          variant={
            estado === "firmo"
              ? "success"
              : estado === "espera"
                ? "secondary"
                : "brand"
          }
        >
          {estado === "firmo"
            ? "Firmó"
            : estado === "espera"
              ? "En espera"
              : "Pendiente"}
        </Badge>
        <span className="text-sm text-muted-foreground">{cuando}</span>
      </div>
    </div>
  )
}

/** Firma digital con un proveedor de firma electrónica (promesa o escrituras). */
export function SignDocument({
  tipo,
  c,
  firmadas = false,
}: {
  tipo: Tipo
  c: Cierre
  firmadas?: boolean
}) {
  const t = textos[tipo]
  const base = `/plataforma/cierre/${c.oferta.id}`

  /* Escrituras firmadas */
  if (tipo === "escrituras" && firmadas) {
    return (
      <>
        <PageHead
          title="Escrituras firmadas"
          subtitle={`${c.item.name} · ${c.item.city}`}
          actions={
            <>
              <Badge variant="success">Firmadas</Badge>
              <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
            </>
          }
        />
        <ResultCard
          title="Firmaron las escrituras"
          chip="Firmadas el 23 de diciembre de 2026"
        >
          La notaría ya autorizó el documento.{" "}
          <b>Ahora falta registrar el inmueble a tu nombre.</b>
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
                  text: "23 de diciembre",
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
      </>
    )
  }

  const extra: [string, string][] =
    tipo === "promesa"
      ? [
          ["Apartado (1 %)", `${formatCOP(c.apartado)} ✓`],
          ["Pago del 10 %", `${formatCOP(c.primerPago)} · por pagar`],
        ]
      : [
          ["Apartado (1 %)", `${formatCOP(c.apartado)} ✓`],
          ["10 % pagado", `${formatCOP(c.primerPago)} ✓`],
          ["Saldo", `${formatCOP(c.saldo)} · por pagar`],
        ]
  const siguientePaso = `${base}/${tipo === "promesa" ? "pago" : "saldo"}`

  return (
    <>
      <PageHead
        title={t.titulo}
        subtitle={`${t.subtitulo} · ${c.item.name}`}
        actions={
          <>
            <Badge variant="brand">Falta tu firma</Badge>
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />

      <Banner
        tone="info"
        title={
          tipo === "promesa"
            ? "Firmas y pagas en el mismo proceso"
            : "Firmas y pagas el saldo en el mismo proceso"
        }
      >
        {tipo === "promesa"
          ? `Ya apartaste el inmueble con el 1 % (${formatCOP(c.apartado)}). Firmas la promesa y de una vez pagas el 10 % (${formatCOP(c.primerPago)}).`
          : `Firmas las escrituras y de una vez pagas el saldo (${formatCOP(c.saldo)}). Así el inmueble pasa a tu nombre.`}
      </Banner>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-5">
          <div>
            <h2 className="text-2xl">{t.h2}</h2>
            <p className="text-[14px]">{t.texto}</p>
          </div>

          <div className="flex items-center gap-3.5 border-y border-border py-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
              <FileText aria-hidden className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <b>{t.archivo}</b>
              <span className="text-[14px] text-muted-foreground">
                {t.detalle}
              </span>
            </div>
            <Button variant="outline" size="sm">
              Ver documento
            </Button>
          </div>

          {tipo === "promesa" ? (
            <Note title="Después de firmar, pagas el 10 %">
              Al terminar la firma te llevamos a pagar el 10 % (
              {formatCOP(c.primerPago)}) con PSE o tarjeta.
            </Note>
          ) : (
            <Note title="Antes de firmar">
              Tu crédito debe estar desembolsado y el seguro del inmueble
              contratado. Al terminar la firma pagas el saldo.
            </Note>
          )}

          <div className="flex flex-col gap-2.5">
            <b>Quiénes firman</b>
            <Firmante
              ini="CR"
              nombre="Camila Rodríguez"
              rol="Compradora · tú"
              estado="pendiente"
              cuando="Falta tu firma"
            />
            <Firmante
              ini="ET"
              nombre="Edgar Torres"
              rol="Dueño del inmueble"
              estado="firmo"
              cuando="Hoy, 10:05 a. m."
            />
            {tipo === "escrituras" && (
              <Firmante
                ini="NT"
                nombre="Notaría"
                rol="Autoriza la escritura"
                estado="espera"
                cuando="Firma después de ustedes"
              />
            )}
          </div>

          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Firmas en un sitio seguro</b>
              <span className="text-[14px]">
                Te llevamos a la página del proveedor de firma electrónica. Al
                terminar, vuelves aquí y el documento queda guardado en tu
                cuenta.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <ContactAdvisorButton />
            <Link href={siguientePaso} className={buttonVariants()}>
              Firmar y continuar al pago
            </Link>
          </div>
        </Card>

        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={c.item}
            extra={[["Precio acordado", formatCOP(c.acordado)], ...extra]}
          />
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Cómo se firma</h3>
            <Timeline
              items={[
                {
                  state: "now",
                  title: "Revisa el documento",
                  text: "Léelo completo antes de firmar",
                },
                {
                  state: "todo",
                  title: "Firma",
                  text: "Verificas tu identidad y firmas con un código al celular",
                },
                {
                  state: "todo",
                  title: tipo === "promesa" ? "Paga el 10 %" : "Paga el saldo",
                  text: "Con PSE o tarjeta, en la pasarela de pagos",
                },
              ]}
            />
          </Card>
        </aside>
      </div>
    </>
  )
}
