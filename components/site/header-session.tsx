"use client"

import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react"
import Link from "next/link"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cerrarSesion, useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

function Inicial({ nombre }: { nombre: string }) {
  return (
    <Avatar>
      <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
        {nombre.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}

/**
 * Parte derecha de la cabecera: sin sesión, los botones de acceso (solo escritorio); con sesión, el usuario
 * (en cualquier ancho) con su menú.
 */
export function HeaderSession() {
  const nombre = useNombre()

  if (!nombre)
    return (
      <div className="hidden items-center gap-3 xl:flex">
        <Link
          href="/acceso?modo=login"
          className={buttonVariants({ variant: "outline" })}
        >
          Iniciar sesión
        </Link>
        <Link href="/acceso" className={buttonVariants()}>
          Crear cuenta
        </Link>
      </div>
    )

  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Sesión iniciada como ${nombre}`}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          <Inicial nombre={nombre} />
          <span className="max-w-[140px] truncate max-sm:hidden">{nombre}</span>
          <ChevronDown aria-hidden className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem render={<Link href="/plataforma" />}>
            <LayoutDashboard aria-hidden />
            Mi cuenta
          </DropdownMenuItem>
          <DropdownMenuItem onClick={cerrarSesion}>
            <LogOut aria-hidden />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

/** Botones del menú móvil según haya sesión o no. */
export function MobileSession() {
  const nombre = useNombre()

  if (!nombre)
    return (
      <div className="mt-5 flex flex-col gap-3">
        <Link
          href="/acceso?modo=login"
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Iniciar sesión
        </Link>
        <Link href="/acceso" className={cn(buttonVariants(), "w-full")}>
          Crear cuenta
        </Link>
      </div>
    )

  return (
    <div className="mt-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 px-1">
        <Inicial nombre={nombre} />
        <span className="truncate font-medium">{nombre}</span>
      </div>
      <Link href="/plataforma" className={cn(buttonVariants(), "w-full")}>
        Mi cuenta
      </Link>
      <button
        type="button"
        onClick={cerrarSesion}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full cursor-pointer"
        )}
      >
        Cerrar sesión
      </button>
    </div>
  )
}
