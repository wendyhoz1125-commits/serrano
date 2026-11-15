"use client"

import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import Link, { useEnPlataforma } from "@/components/site/link"
import { hayDondeVolver } from "@/components/site/nav-tracker"
import { buttonVariants } from "@/components/ui/button"

/**
 * «Volver»: regresa a la página desde la que se llegó (mis inmuebles, una búsqueda, la agenda…).
 * Si se abrió la ficha directo, lleva a la lista que se indica en href.
 */
export function BackButton({
  href,
  label,
}: {
  href: string
  label: string
}) {
  const router = useRouter()
  const enPlataforma = useEnPlataforma()
  return (
    <Link
      href={href}
      onClick={(e) => {
        if (hayDondeVolver()) {
          e.preventDefault()
          router.back()
        }
      }}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <ArrowLeft aria-hidden />
      {enPlataforma ? "Volver" : label}
    </Link>
  )
}
