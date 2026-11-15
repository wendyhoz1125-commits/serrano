import { Check, CircleAlert } from "lucide-react"

import type { AuthCopy } from "@/components/site/auth-shell"
import { cn } from "@/lib/utils"

/* Textos y piezas del flujo de recuperar contraseña (sin "use client": las usan páginas de servidor). */
export const copyPaso1: AuthCopy = {
  eyebrow: "¿Olvidaste tu contraseña?",
  title: "No te preocupes, te ayudamos a recuperarla",
  text: "Es rápido y lo haces tú mismo desde tu correo, sin llamar a nadie.",
  items: [
    "Te enviamos un enlace a tu correo",
    "Creas una contraseña nueva en un minuto",
    "Tus datos y tus inmuebles siguen intactos",
  ],
}
export const copyEnviado: AuthCopy = {
  eyebrow: "Revisa tu correo",
  title: "Te enviamos el enlace para crear tu contraseña nueva",
  text: "Ábrelo desde el mismo equipo y sigue los pasos. Solo toma un minuto.",
  items: [
    "El enlace funciona durante 1 hora",
    "Solo se puede usar una vez",
    "Si no lo ves, revisa la carpeta de spam",
  ],
}
export const copyNueva: AuthCopy = {
  eyebrow: "Casi listo",
  title: "Crea una contraseña nueva para tu cuenta",
  text: "Elige una que puedas recordar y que no uses en otros sitios.",
  items: ["Mínimo 8 caracteres", "Mezcla letras y números", "Puedes mostrarla mientras escribes"],
}
export const copyListo: AuthCopy = {
  eyebrow: "Contraseña actualizada",
  title: "Listo, ya puedes volver a entrar a tu cuenta",
  text: "Tus visitas, ofertas e inmuebles siguen donde los dejaste.",
  items: [
    "Usa tu contraseña nueva para entrar",
    "Cerramos tus sesiones abiertas en otros equipos",
    "Te enviamos un correo de confirmación",
  ],
}
export const copyVencido: AuthCopy = {
  eyebrow: "Enlace vencido",
  title: "Ese enlace ya no sirve, pero puedes pedir otro",
  text: "Por seguridad, cada enlace dura 1 hora y se usa una sola vez.",
  items: [
    "Pide un enlace nuevo con tu correo",
    "Te llega en unos minutos",
    "Tu contraseña actual no ha cambiado",
  ],
}

export function StatusIcon({ kind }: { kind: "ok" | "warn" }) {
  const Icon = kind === "ok" ? Check : CircleAlert
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-14 items-center justify-center rounded-full border-2",
        kind === "ok"
          ? "border-success bg-success-soft text-success"
          : "border-input bg-accent text-foreground"
      )}
    >
      <Icon className="size-7" strokeWidth={2.8} />
    </span>
  )
}

