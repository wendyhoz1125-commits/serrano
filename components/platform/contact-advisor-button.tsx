"use client"

import { Button } from "@/components/ui/button"
import { abrirChat } from "@/lib/conversaciones"

/** «Contactar con un asesor»: abre el centro de conversaciones con una conversación nueva. */
export function ContactAdvisorButton({
  variant = "outline",
  className,
  detalle,
}: {
  variant?: "default" | "outline"
  className?: string
  detalle?: string
}) {
  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      onClick={() => abrirChat(detalle)}
    >
      Contactar con un asesor
    </Button>
  )
}
