"use client"

import { Photo } from "@/components/photo"
import { OfertaCard } from "@/components/platform/oferta-card"
import { Reporte } from "@/components/platform/parts"
import { conAvance, useMarcas } from "@/lib/avance"
import { etapaComprador, textoEtapa } from "@/lib/etapas"
import {
  getOfertable,
  misOfertas,
  ofertasCerradas,
  type Ofertable,
} from "@/lib/ofertas"

/** Por etapa (0 a 5): lugar en la lista y, si le toca al comprador, a qué paso lleva. */
const acciones = [
  { orden: 4, continuar: false },
  { orden: 0, continuar: true },
  { orden: 1, continuar: true, paso: "apartado" },
  { orden: 2, continuar: true, paso: "promesa" },
  { orden: 3, continuar: true, paso: "saldo" },
  { orden: 5, continuar: false },
]

/** Con el saldo pagado, en la etapa 5 queda la cita en la notaría. */
const cita = { orden: 3, continuar: true, paso: "escrituras" }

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
  const ofertas = misOfertas
    .map((o) => conAvance(o, marcas))
    .map((o) => {
      const etapa = etapaComprador(o)
      return {
        o,
        etapa,
        accion: etapa === 4 && o.saldoPagado ? cita : acciones[etapa],
      }
    })
    .sort((a, b) => a.accion.orden - b.accion.orden)
  const cuantas = (estado: string) =>
    ofertas.filter(({ o }) => o.estado === estado).length

  return (
    <>
      <Reporte
        items={[
          ["Ofertas hechas", ofertas.length + ofertasCerradas.length],
          ["Esperando respuesta", cuantas("enviada")],
          ["Contraofertas por responder", cuantas("contraoferta")],
          ["Aceptadas", cuantas("aceptada")],
        ]}
      />

      <div className="flex flex-col gap-4">
        {ofertas.map(({ o, etapa, accion }) => {
          const item = getOfertable(o.ofertableId)!
          const detalle = `/plataforma/mis-ofertas/${o.id}`
          return (
            <OfertaCard
              key={o.id}
              nivel="h2"
              medio={<Foto item={item} />}
              estado={etapa === 5 ? "comprada" : o.estado}
              nombre={item.name}
              nombreHref={detalle}
              tipo={tipo(item)}
              monto={o.monto}
              linea={
                etapa === 5
                  ? "Compra terminada"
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
