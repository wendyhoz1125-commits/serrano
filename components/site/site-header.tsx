import Image from "next/image"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import { MobileMenu } from "@/components/site/mobile-menu"
import { LanguageMenu } from "@/components/site/language-menu"
import { NavLinks } from "@/components/site/nav-links"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <AutoCloseMenus />
      <div className="mx-auto flex max-w-[1440px] items-center px-5 py-2.5 md:px-8">
        <Link href="/" aria-label="Serrano Inmobiliaria, inicio" className="flex-none">
          <Image
            src="/brand/logo-serrano-inmobiliaria.png"
            alt="Serrano Inmobiliaria"
            width={157}
            height={60}
            priority
            className="h-10 w-auto mix-blend-multiply md:h-12 dark:mix-blend-screen dark:invert"
          />
        </Link>

        <NavLinks
          className="ml-8 hidden items-center gap-1 xl:flex"
          linkClassName=""
        />

        <div className="ml-auto hidden items-center gap-3 xl:flex">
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

        <div className="ml-auto flex items-center xl:ml-0">
          <ThemeToggle className="-mr-0.5" />
          <LanguageMenu />
          {/* Menú móvil y tablet, con animación al abrir y cerrar */}
          <MobileMenu>
              <NavLinks
                className="flex flex-col"
                linkClassName="rounded-md px-3 py-2.5 text-base"
                activeClassName=""
              />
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
          </MobileMenu>
        </div>
      </div>
    </header>
  )
}
