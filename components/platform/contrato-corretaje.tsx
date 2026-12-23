"use client"

import { Check, FileText, ShieldCheck } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { EtapasPublicacion } from "@/components/platform/etapas-publicacion"
import { Exclusividad } from "@/components/platform/exclusividad"
import {
  Avatar,
  BackLink,
  Banner,
  PageHead,
  ResultCard,
  Rows,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import Link from "@/components/site/link"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { etapaPublicacion } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"
import { textoSesion } from "@/lib/fotos"
import { COMISIONES, pct } from "@/lib/gastos"
import { estadoPublicacion } from "@/lib/ofertas"
import { comision, IVA, MESES_CONTRATO } from "@/lib/publicar"
import {
  firmarContrato,
  firmarPub,
  regenerarContrato,
  usePubCambios,
  usePublicacion,
  vencerFirma,
} from "@/lib/publicaciones"
import { useNombre, useTipoCliente } from "@/lib/session"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

const iniciales = (n: string) =>
  n
    .split(" ")
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase()

const volver = (
  <BackLink href="/plataforma/vender">Mis inmuebles y proyectos</BackLink>
)

/** La única pantalla para firmar el corretaje: se llega al terminar de publicar
    y desde Mis inmuebles. Con la firma de todos los dueños queda publicado. */
export function ContratoCorretaje({ id }: { id: string }) {
  const { p, creada } = usePublicacion(id)
  const datos = usePubCambios()
  const tipoCuenta = useTipoCliente()
  const nombre = useNombre() || "Camila"
  /* Empieza en lo que eligió al crear; al firmar todavía puede cambiarla. */
  const [cambio, setExclusivo] = useState<"si" | "no">()
  const elegido = cambio ?? (p?.exclusiva ? "si" : "no")

  if (!p)
    return (
      <>
        <PageHead title="Firmar contrato" actions={volver} />
        <Banner tone="info" title="No encontramos esta publicación">
          Puede que la hayas eliminado. Las demás siguen en Mis inmuebles y
          proyectos.
        </Banner>
      </>
    )

  const proyecto = p.tipo === "proyecto"
  const otroProyecto = proyecto && tipoCuenta === "constructora"
  const que = proyecto ? "proyecto" : "inmueble"
  const porcentaje = creada?.porcentaje ?? COMISIONES[tipoCuenta].urbano
  const c = comision(p.precio, porcentaje)
  const otros = creada?.otrosDuenos ?? []
  const firmaste = !!creada?.firmaste
  const vencido = p.estado === "Borrador" && !!creada?.firmaVencida
  const firmado = etapaPublicacion(p.estado) === 5
  const exclusivo = firmaste || firmado ? !!p.exclusiva : elegido === "si"
  const sesion = datos.fotos[id]
  const etapas = (
    <Card className="gap-3 p-5">
      <h3 className="text-xl">Etapas</h3>
      <EtapasPublicacion actual={vencido ? 3 : etapaPublicacion(p.estado)} />
    </Card>
  )

  if (firmado)
    return (
      <>
        <PageHead
          title={`Tu ${que} ya está publicado`}
          subtitle={`${p.nombre} · ${p.ciudad}`}
          actions={
            <>
              <Badge variant={estadoPublicacion[p.estado].variante}>
                {estadoPublicacion[p.estado].texto}
              </Badge>
              {p.exclusiva && <Badge variant="info">Destacado</Badge>}
            </>
          }
        />
        <ResultCard
          title={
            otros.length ? "Firmaron todos los dueños" : "Firmaste el contrato"
          }
          chip={`${p.nombre} · ${p.ciudad.split(",")[0]}`}
          actions={
            <>
              <Link href="/plataforma/vender" className={buttonVariants()}>
                Ver mis inmuebles
              </Link>
              <Link
                href={`/plataforma/publicar${otroProyecto ? "/proyecto" : ""}`}
                className={buttonVariants({ variant: "outline" })}
              >
                {otroProyecto ? "Crear otro proyecto" : "Crear otro inmueble"}
              </Link>
            </>
          }
        >
          Ya está en la web.{" "}
          {creada?.conAsesor
            ? "Te asignamos un asesor por zona para acompañarte."
            : "Si necesitas un asesor, lo pides desde la publicación."}
        </ResultCard>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {etapas}
          <Card className="gap-4 p-5">
            <h3 className="text-xl">Mientras tanto</h3>
            <ul className="flex flex-col">
              {[
                "Te avisamos por correo y WhatsApp",
                "Las visitas y ofertas llegan a tu cuenta",
                ...(sesion
                  ? [
                      `Sesión de fotos ${textoSesion(sesion)}: te escribimos para acordar el día`,
                    ]
                  : []),
                ...(p.exclusiva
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
          </Card>
        </div>
      </>
    )

  const firmantes = [
    {
      nombre,
      rol: "Vendedor · tú",
      cuando: firmaste ? "Firmaste hoy" : "Falta tu firma",
      listo: firmaste,
    },
    ...otros.map((n) => ({
      nombre: n,
      rol: "Propietario",
      cuando: firmaste ? "Ya le enviamos el contrato" : "Firma después de ti",
      listo: false,
    })),
  ]

  return (
    <>
      <PageHead
        title="Firmar contrato"
        subtitle={`Contrato de corretaje · ${p.nombre}`}
        actions={
          <>
            <Badge variant={estadoPublicacion[p.estado].variante}>
              {estadoPublicacion[p.estado].texto}
            </Badge>
            {volver}
          </>
        }
      />

      {vencido ? (
        <Banner tone="warn" title="No firmaron el contrato a tiempo">
          Pasaron 5 días hábiles sin la firma de todos los dueños: tu
          publicación volvió a Borrador. Tus datos y documentos siguen
          guardados.
        </Banner>
      ) : firmaste ? (
        <Banner tone="info" title="Falta que firmen los demás dueños">
          Les enviamos el contrato por correo. Tienen 5 días hábiles; si no
          firman a tiempo, vuelve a borrador.
        </Banner>
      ) : (
        <Banner
          tone="info"
          title={
            otros.length
              ? "Se publica cuando firmen todos los dueños"
              : "Con tu firma queda publicado"
          }
        >
          {proyecto ? "Tu proyecto" : "Tu inmueble"} pasó la validación.{" "}
          {otros.length
            ? "Firmas tú primero y les enviamos el contrato a los demás."
            : "Firma el contrato y sale en la web de inmediato."}
        </Banner>
      )}

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-5">
          <div>
            <h2 className="text-2xl">Contrato de corretaje</h2>
            <p className="text-[14px]">
              Es el acuerdo con Serrano para ofrecer{" "}
              {proyecto ? "el proyecto" : "el inmueble"} en la web y acompañarte
              hasta la venta. Se firma de forma digital.
            </p>
          </div>

          <Rows
            items={[
              ["Duración", `${MESES_CONTRATO} meses`],
              ["Comisión", `${pct(porcentaje)} % · ${formatCOP(c.base)}`],
              [`IVA (${pct(IVA)} %)`, `${formatCOP(c.iva)} · aparte`],
              ["Se cobra", "Al firmar la escritura de venta"],
              ...(firmaste
                ? ([["Exclusividad", exclusivo ? "Sí" : "No"]] as [
                    string,
                    string,
                  ][])
                : []),
            ]}
          />

          <div className="flex flex-wrap items-center gap-3.5 border-y border-border py-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
              <FileText aria-hidden className="size-5" />
            </span>
            <div className="flex min-w-40 flex-1 flex-col">
              <b>Contrato de corretaje.pdf</b>
              <span className="text-[14px] text-muted-foreground">
                6 páginas · con tus datos y tu comisión
              </span>
            </div>
            <Button variant="outline" size="sm">
              Ver documento
            </Button>
          </div>

          {vencido ? (
            <div className="flex flex-col gap-3">
              <b>Qué puedes hacer</b>
              <p>
                Generamos el contrato de nuevo con la misma comisión y las
                mismas condiciones, y se lo enviamos otra vez a los dueños.
              </p>
              <Button
                className="self-end max-sm:w-full"
                onClick={() => regenerarContrato(id)}
              >
                Generar el contrato de nuevo
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2.5">
                <b>Quiénes firman</b>
                {firmantes.map((f) => (
                  <div
                    key={f.nombre}
                    className="flex items-center gap-3.5 rounded-xl border border-border px-4 py-3"
                  >
                    <Avatar initials={iniciales(f.nombre)} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <b>{f.nombre}</b>
                      <span className="text-[14px] text-muted-foreground">
                        {f.rol}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-right">
                      <Badge variant={f.listo ? "success" : "brand"}>
                        {f.listo ? "Firmado" : "Pendiente"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {f.cuando}
                      </span>
                    </div>
                  </div>
                ))}
                <span className="text-[14px] text-muted-foreground">
                  Serrano firma sola al final. El plazo es de 5 días hábiles.
                </span>
              </div>

              {firmaste ? (
                <div className="flex flex-col gap-2 border-t border-border pt-5">
                  <button
                    type="button"
                    className={demo}
                    onClick={() => firmarPub(id, exclusivo)}
                  >
                    Demostración: simular que firmaron
                  </button>
                  <button
                    type="button"
                    className={demo}
                    onClick={() => vencerFirma(id)}
                  >
                    Demostración: simular que pasaron 5 días hábiles sin firma
                  </button>
                </div>
              ) : (
                <>
                  <div
                    role="note"
                    className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
                  >
                    <ShieldCheck
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0"
                    />
                    <div className="flex flex-col gap-0.5">
                      <b>Firmas en un sitio seguro</b>
                      <span className="text-[14px]">
                        Te llevamos a la página del proveedor de firma
                        electrónica. Al terminar, vuelves aquí y el contrato
                        queda guardado en tu cuenta.
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-5 border-t border-border pt-5">
                    <Exclusividad valor={elegido} onChange={setExclusivo} />
                    <Button
                      className="self-end max-sm:w-full"
                      onClick={() =>
                        conIdentidad(() => {
                          firmarContrato(id, elegido === "si")
                          window.scrollTo({ top: 0 })
                        })
                      }
                    >
                      {otros.length ? "Firmar contrato" : "Firmar y publicar"}
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </Card>

        <aside className="flex flex-col gap-5">
          <Card className="gap-1 p-5">
            <h3 className="text-xl">{p.nombre}</h3>
            <span className="text-muted-foreground">{p.ciudad}</span>
            <span>
              {p.precioDesde ? "Desde " : "Precio "}
              {formatCOP(p.precio)}
            </span>
          </Card>
          {etapas}
          <ContactAdvisorButton />
        </aside>
      </div>
    </>
  )
}

function DeLaRuta() {
  return <ContratoCorretaje id={useSearchParams().get("id") ?? ""} />
}

/** Contrato de una publicación hecha en este navegador: el número va en la dirección. */
export function ContratoCreada() {
  return (
    <Suspense fallback={null}>
      <DeLaRuta />
    </Suspense>
  )
}
