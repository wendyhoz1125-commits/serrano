import type { Metadata } from "next"
import Link from "next/link"

import { AuthShell } from "@/components/site/auth-shell"
import { copyVencido, StatusIcon } from "@/components/site/recover-parts"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Enlace vencido" }

export default function Page() {
  return (
    <AuthShell
      copy={copyVencido}
      back={{ href: "/acceso?modo=login", label: "← Volver a iniciar sesión" }}
    >
      <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 md:p-10">
        <StatusIcon kind="warn" />
        <h1 className="text-[26px] leading-tight">Este enlace venció</h1>
        <p>
          El enlace para crear tu contraseña ya se usó o pasó más de 1 hora.
          Pide uno nuevo y lo recibes en unos minutos.
        </p>
        <Link href="/recuperar" className={buttonVariants({ size: "lg" })}>
          Pedir un enlace nuevo
        </Link>
        <p className="text-muted-foreground">
          ¿Ya la recordaste?{" "}
          <Link href="/acceso?modo=login" className="font-semibold text-foreground underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
