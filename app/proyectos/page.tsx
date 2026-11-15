import type { Metadata } from "next"

import { ListingRoute } from "@/components/site/listing-route"

export const metadata: Metadata = {
  title: "Proyectos",
  description:
    "Proyectos de constructoras aliadas: planos, precios y fechas de entrega.",
}

export default function ProyectosPage() {
  return <ListingRoute kind="proyectos" />
}
