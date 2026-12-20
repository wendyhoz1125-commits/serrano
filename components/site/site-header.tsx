import Image from "next/image"
import Link from "next/link"

import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import { MobileMenu } from "@/components/site/mobile-menu"
import { HeaderSession, MobileSession } from "@/components/site/header-session"
import { LanguageMenu } from "@/components/site/language-menu"
import { NavLinks } from "@/components/site/nav-links"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <AutoCloseMenus />
      <div className="mx-auto flex max-w-[1440px] items-center px-5 py-2.5 md:px-8">
        <Link
          href="/"
          aria-label="Serrano Inmobiliaria, inicio"
          className="flex-none"
        >
          <Image
            src="/brand/logo-serrano-inmobiliaria.png"
            alt="Serrano Inmobiliaria"
            width={157}
            height={60}
            priority
            className="h-10 w-auto mix-blend-multiply md:h-12"
          />
        </Link>

        <NavLinks
          className="ml-8 hidden items-center gap-1 xl:flex"
          linkClassName=""
        />

        <div className="ml-auto flex items-center gap-1 xl:gap-3">
          <HeaderSession />

          <div className="flex items-center">
            <LanguageMenu />
            {/* Menú móvil y tablet, con animación al abrir y cerrar */}
            <MobileMenu>
              <NavLinks
                className="flex flex-col"
                linkClassName="rounded-md px-3 py-2.5 text-base"
                activeClassName=""
              />
              <MobileSession />
            </MobileMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
