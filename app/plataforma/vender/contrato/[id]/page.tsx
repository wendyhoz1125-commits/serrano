import type { Metadata } from "next"
import { notFound } from "next/navigation"

import {
  ContratoCorretaje,
  ContratoCreada,
} from "@/components/platform/contrato-corretaje"
import { publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Firmar contrato" }

/* Las que están en ajustes llegan aquí al corregirse. */
const porFirmar = publicaciones.filter(
  (p) => p.estado === "Firma de contrato" || p.estado === "Cambios solicitados"
)

/* «creada» sirve a todas las publicaciones hechas en el navegador (?id=…). */
export function generateStaticParams() {
  return [...porFirmar.map((p) => ({ id: p.id })), { id: "creada" }]
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (id === "creada") return <ContratoCreada />
  if (!porFirmar.some((p) => p.id === id)) notFound()
  return <ContratoCorretaje id={id} />
}
