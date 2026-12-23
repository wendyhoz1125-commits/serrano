"use client"

import { filasGiro } from "@/components/platform/liquidacion"
import {
  Banner,
  GastosAgregados,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Card } from "@/components/ui/card"
import {
  avanceCierre,
  guardarMarca,
  useMarcas,
  type PasoCierre,
} from "@/lib/avance"
import { liquidacion, type Valores } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"
import { COMISIONES } from "@/lib/gastos"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

const titulos: Record<PasoCierre, string> = {
  registro: "Registro del inmueble",
  desembolso: "Desembolso del crédito",
  giro: "Giro al vendedor",
  entrega: "Entrega con acta",
}

const simular: Record<PasoCierre, string> = {
  registro: "simular que quedó registrada",
  desembolso: "simular que el banco desembolsó el crédito",
  giro: "simular el giro de la fiduciaria",
  entrega: "simular la entrega con acta",
}

/** Después de firmar: registro, desembolso del crédito (si hay), giro y entrega.
    El comprador ve el avance; el vendedor, además, cuánto recibe. */
export function CierreFinal({
  id,
  v,
  rol,
  porcentaje = COMISIONES.propietario.urbano,
}: {
  id: string
  v: Valores
  rol: "comprador" | "vendedor"
  porcentaje?: number
}) {
  const a = avanceCierre(id, v.credito > 0, useMarcas())
  const vende = rol === "vendedor"
  const l = liquidacion(v, porcentaje)

  const textos: Record<PasoCierre, string> = {
    registro: a.devuelto
      ? "La oficina de registro lo devolvió. El asesor lo corrige y lo presenta otra vez."
      : vende
        ? "Queda a nombre del comprador. Suele tardar unos días."
        : "Queda a tu nombre. Suele tardar unos días.",
    desembolso: vende
      ? `El banco te gira ${formatCOP(v.credito)} directo a tu cuenta.`
      : "Tu banco gira el crédito directo al vendedor.",
    giro: vende
      ? "La fiduciaria descuenta tus gastos y te gira el resto."
      : "La fiduciaria le entrega al vendedor lo que corresponde.",
    entrega: vende
      ? "Entregas el inmueble cuando ya tienes tu dinero."
      : "Tu asesor coordina la entrega y firmas el acta.",
  }

  return (
    <>
      {!a.actual && (
        <Banner
          tone="ok"
          title={vende ? "Vendido y entregado" : "Recibiste tu inmueble"}
        >
          La entrega quedó con acta firmada. Avisamos a ambas partes.
        </Banner>
      )}
      <div className={vende ? "grid items-start gap-5 md:grid-cols-2" : "grid"}>
        <Card>
          <h3 className="text-2xl">
            {a.actual ? "Cómo va el cierre" : "Cierre terminado"}
          </h3>
          <Timeline
            items={[
              {
                state: "done",
                title: "Escrituras firmadas",
                text: "En la notaría",
              },
              ...a.pasos.map((p) => ({
                state: p.hecho
                  ? ("done" as const)
                  : p.paso !== a.actual
                    ? ("todo" as const)
                    : p.paso === "registro" && a.devuelto
                      ? ("alert" as const)
                      : ("now" as const),
                title:
                  vende && p.paso === "giro"
                    ? "Giro a tu cuenta"
                    : titulos[p.paso],
                text: p.hecho ? "Listo" : textos[p.paso],
              })),
            ]}
          />
          {a.actual === "registro" && !a.devuelto && (
            <button
              type="button"
              className={demo}
              onClick={() => guardarMarca(`${id}:registro-devuelto`)}
            >
              Demostración: simular que el registro devuelve el trámite
            </button>
          )}
          {a.pasos
            .filter((p) => p.paso === a.actual)
            .map((p) => (
              <button
                key={p.marca}
                type="button"
                className={demo}
                onClick={() => guardarMarca(p.marca)}
              >
                Demostración: {simular[p.paso]}
              </button>
            ))}
        </Card>
        {vende && (
          <Card>
            <h3 className="text-2xl">
              {a.actual ? "Cuánto recibes" : "Cuánto recibiste"}
            </h3>
            <Rows
              items={[
                ["Precio acordado", formatCOP(v.acordado)],
                ...l.vendedor.map(
                  ([k, n]) => [k, `− ${formatCOP(n)}`] as [string, string]
                ),
              ]}
            />
            <GastosAgregados filas={l.gastos.vendedor.filas} descuento />
            <div className="border-t border-border">
              <Rows items={filasGiro(v, l.giro)} />
            </div>
          </Card>
        )}
      </div>
    </>
  )
}
