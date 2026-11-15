"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { HomeNew } from "@/components/platform/home-new"
import { HomeVendedor } from "@/components/platform/home-vendedor"

function Elegir() {
  /* Demo: la cuenta de ejemplo ya tiene inmuebles creados. Con ?nuevo se ve el inicio de una persona nueva. */
  const nuevo = useSearchParams().has("nuevo")
  return nuevo ? <HomeNew /> : <HomeVendedor />
}

export function HomeSwitch() {
  return (
    <Suspense fallback={null}>
      <Elegir />
    </Suspense>
  )
}
