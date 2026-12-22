import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Desistimiento } from "@/components/platform/desistimiento"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Desistir de la venta" }

export function generateStaticParams() {
  return publicaciones.flatMap((p) =>
    p.ofertas
      /* Las que se pueden aceptar también tienen su pantalla. */
      .filter(
        (o) =>
          p.tipo === "inmueble" &&
          ["nueva", "contraoferta", "aceptada"].includes(o.estado)
      )
      .map((o) => ({ id: p.id, ofertaId: o.id }))
  )
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; ofertaId: string }>
}) {
  const { id, ofertaId } = await params
  const p = getPublicacion(id)
  const o = p?.ofertas.find((x) => x.id === ofertaId)
  if (!p || !o || p.tipo !== "inmueble") notFound()
  return (
    <Desistimiento
      d={{
        clave: `v-${p.id}-${o.id}`,
        nombre: p.nombre,
        ubicacion: p.ciudad,
        monto: o.monto,
        apartado: (o.etapa ?? 2) >= 3,
        promesa: (o.etapa ?? 2) >= 4,
        rol: "vendedor",
        volver: `/plataforma/vender/ofertas/${p.id}/${o.id}`,
      }}
    />
  )
}
