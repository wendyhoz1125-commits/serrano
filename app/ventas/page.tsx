import type { Metadata } from "next"

import { ListingRoute } from "@/components/site/listing-route"

export const metadata: Metadata = {
  title: "Ventas",
  description: "Inmuebles nuevos y usados en venta. Mira lo que hay para ti.",
}

export default function VentasPage() {
  return <ListingRoute kind="ventas" />
}
