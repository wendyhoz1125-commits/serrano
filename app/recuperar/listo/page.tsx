import type { Metadata } from "next"
import Link from "next/link"

import { AuthShell } from "@/components/site/auth-shell"
import { copyListo, StatusIcon } from "@/components/site/recover-parts"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Contraseña actualizada" }

export default function Page() {
  return (
    <AuthShell
      copy={copyListo}
      back={{ href: "/acceso?modo=login", label: "← Volver a iniciar sesión" }}
    >
      <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 md:p-10">
        <StatusIcon kind="ok" />
        <h1 className="text-[26px] leading-tight">Tu contraseña se actualizó</h1>
        <p>
          Ya puedes iniciar sesión con tu contraseña nueva. Por seguridad
          cerramos tus sesiones abiertas en otros equipos y te enviamos un
          correo de confirmación.
        </p>
        <Link href="/acceso?modo=login" className={buttonVariants({ size: "lg" })}>
          Iniciar sesión
        </Link>
      </div>
    </AuthShell>
  )
}
