"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { HomeNew } from "@/components/platform/home-new"
import { HomeVendedor } from "@/components/platform/home-vendedor"

function Elegir() {
  /* Demo: la cuenta de ejemplo ya tiene inmuebles creados. Con ?nuevo se ve el inicio de una persona nueva
     y con ?comprador el de quien no ha publicado pero ya hizo ofertas. */
  const params = useSearchParams()
  if (params.has("comprador")) return <HomeNew conOfertas />
  return params.has("nuevo") ? <HomeNew /> : <HomeVendedor />
}

export function HomeSwitch() {
  return (
    <Suspense fallback={null}>
      <Elegir />
    </Suspense>
  )
}
