"use client"

import { Photo } from "@/components/photo"
import { OfertaCard } from "@/components/platform/oferta-card"
import { Reporte } from "@/components/platform/parts"
import {
  avanceCierre,
  conAvance,
  estadoDesistimiento,
  estadoLiquidacion,
  marcaFirma,
  textoCierre,
  textoDesistimiento,
  useMarcas,
} from "@/lib/avance"
import { etapaComprador, textoEtapa } from "@/lib/etapas"
import {
  getOfertable,
  misOfertas,
  ofertasCerradas,
  type MiOferta,
  type Ofertable,
} from "@/lib/ofertas"

type Accion = { orden: number; continuar: boolean; paso?: string }

/** Por etapa (0 a 5): lugar en la lista y, si le toca al comprador, a qué paso lleva. */
const acciones: Accion[] = [
  { orden: 4, continuar: false },
  { orden: 0, continuar: true },
  { orden: 1, continuar: true, paso: "apartado" },
  { orden: 2, continuar: true, paso: "promesa" },
  { orden: 3, continuar: true, paso: "saldo" },
  { orden: 5, continuar: false },
]

/** La etapa se afina con lo que ya se hizo: firma, costos aceptados, pago o desistimiento. */
function accionDe(o: MiOferta, etapa: number, marcas: string[]): Accion {
  if (etapa === 3 && marcas.includes(marcaFirma(o.id)))
    return { ...acciones[3], paso: "pago" }
  if (etapa !== 4) return acciones[etapa]
  if (o.saldoPagado) return { ...acciones[4], paso: "escrituras" }
  const costos = estadoLiquidacion(o.id, marcas)
  if (costos.lista) return acciones[4]
  /* Ya aceptó los costos y falta el vendedor: no le toca nada. */
  return { ...acciones[4], continuar: !costos.comprador, paso: "liquidacion" }
}

/** Lo que falta en la etapa de las escrituras. */
function lineaCierre(o: MiOferta, marcas: string[]) {
  if (o.saldoPagado) return "Saldo pagado · falta la notaría"
  const costos = estadoLiquidacion(o.id, marcas)
  if (costos.lista) return "Costos aceptados · falta tu saldo"
  if (costos.comprador) return "Aceptaste los costos · falta el vendedor"
  return "Faltan los costos del cierre"
}

/** "Casa · Floridablanca". */
const tipo = (item: Ofertable) =>
  `${item.kind === "proyecto" ? "Proyecto" : item.name.split(" ")[0]} · ${item.city.split(",")[0]}`

function Foto({ item }: { item: Ofertable }) {
  return (
    <div className="relative size-24 overflow-hidden rounded-xl max-sm:h-40 max-sm:w-full">
      <Photo tone={item.tone} label={item.name} />
    </div>
  )
}

/** Resumen y lista de las ofertas del comprador: primero las que piden algo. */
export function MisOfertasLista() {
  const marcas = useMarcas()
  const todas = misOfertas.map((o) => conAvance(o, marcas))
  /* Las que retiró o se cerraron hoy pasan a «Ofertas cerradas». */
  const cerradasHoy = todas.filter(
    (o) => o.estado === "retirada" || o.estado === "rechazada"
  )
  const ofertas = todas
    .filter((o) => !cerradasHoy.includes(o))
    .map((o) => {
      const etapa = etapaComprador(o)
      const desiste =
        etapa >= 2 && etapa < 5
          ? estadoDesistimiento(o.id, marcas, !!o.apartadoPagado)
          : null
      return {
        o,
        etapa,
        desiste,
        cierre:
          etapa === 5
            ? avanceCierre(o.id, !!o.financia && o.pago !== "contado", marcas)
                .actual
            : undefined,
        accion: desiste
          ? { orden: 5, continuar: false }
          : o.estado === "espera"
            ? { orden: 4, continuar: false }
            : accionDe(o, etapa, marcas),
      }
    })
    .sort((a, b) => a.accion.orden - b.accion.orden)
  const cuantas = (estado: string) =>
    ofertas.filter(({ o, desiste }) => !desiste && o.estado === estado).length

  return (
    <>
      <Reporte
        items={[
          ["Ofertas hechas", todas.length + ofertasCerradas.length],
          ["Esperando respuesta", cuantas("enviada")],
          ["Contraofertas por responder", cuantas("contraoferta")],
          ["Aceptadas", cuantas("aceptada")],
        ]}
      />

      <div className="flex flex-col gap-4">
        {ofertas.map(({ o, etapa, accion, desiste, cierre }) => {
          const item = getOfertable(o.ofertableId)!
          const detalle = `/plataforma/mis-ofertas/${o.id}`
          return (
            <OfertaCard
              key={o.id}
              nivel="h2"
              marca
              medio={<Foto item={item} />}
              estado={
                desiste
                  ? desiste === "desistida"
                    ? "desistida"
                    : "desistimiento"
                  : etapa === 5 && !cierre
                    ? "comprada"
                    : o.estado
              }
              nombre={item.name}
              nombreHref={detalle}
              tipo={tipo(item)}
              monto={o.monto}
              linea={
                desiste
                  ? textoDesistimiento[desiste]
                  : o.estado === "espera"
                    ? "El vendedor aceptó otra oferta · falta que le paguen"
                    : cierre
                      ? textoCierre[cierre]
                      : etapa === 5
                        ? "Compra terminada"
                        : etapa === 4
                          ? `${textoEtapa(4)} · ${lineaCierre(o, marcas)}`
                          : etapa < 2 && o.plazo
                            ? `${textoEtapa(etapa)} · ${o.plazo}`
                            : textoEtapa(etapa)
              }
              href={
                accion.paso
                  ? `/plataforma/cierre/${o.id}/${accion.paso}`
                  : detalle
              }
              continuar={accion.continuar}
            />
          )
        })}
      </div>

      <section aria-labelledby="cerradas" className="flex flex-col gap-4">
        <div>
          <h2 id="cerradas" className="text-2xl">
            Ofertas cerradas
          </h2>
          <p className="text-muted-foreground">
            No se cobró nada. Puedes hacer otra oferta.
          </p>
        </div>
        {cerradasHoy.map((o) => {
          const item = getOfertable(o.ofertableId)!
          return (
            <OfertaCard
              key={o.id}
              medio={<Foto item={item} />}
              estado={o.estado}
              nombre={item.name}
              tipo={tipo(item)}
              monto={o.monto}
              linea={
                o.estado === "retirada"
                  ? "La retiraste hoy"
                  : "El inmueble quedó apartado hoy"
              }
              href={`/plataforma/mis-ofertas/${o.id}`}
              continuar={false}
            />
          )
        })}
        {ofertasCerradas.map((o) => {
          const item = getOfertable(o.ofertableId)!
          return (
            <OfertaCard
              key={o.id}
              medio={<Foto item={item} />}
              estado={o.estado}
              nombre={item.name}
              tipo={tipo(item)}
              monto={o.monto}
              linea={`${o.estado === "rechazada" ? "Rechazada" : "Venció"} el ${o.cerrada}`}
              href={`/plataforma/mis-ofertas/${o.id}`}
              continuar={false}
            />
          )
        })}
      </section>
    </>
  )
}
