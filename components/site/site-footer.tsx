import { Mail } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/site/icons"
import { cn } from "@/lib/utils"

const social = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61565195281888",
    Icon: FacebookIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/serrano_inmobiliaria/",
    Icon: InstagramIcon,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@SerranoInmobiliaria",
    Icon: YouTubeIcon,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@serrano_inmobiliaria",
    Icon: TikTokIcon,
  },
]

const linkClass =
  "block py-1.5 text-[#e4e7ea] hover:text-white hover:underline underline-offset-4"

export function SiteFooter() {
  return (
    <footer className="on-dark mt-24 bg-primary text-[#e4e7ea]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-14 pb-10 md:px-8 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link href="/" aria-label="Serrano Inmobiliaria, inicio">
            <Image
              src="/brand/logo-serrano-inmobiliaria.png"
              alt="Serrano Inmobiliaria"
              width={157}
              height={60}
              className="h-12 w-auto brightness-0 invert md:h-[60px]"
            />
          </Link>
          <p className="mt-4 max-w-[280px]">
            Compra o vende tu inmueble por tu cuenta, de principio a fin.
          </p>
          <div className="mt-3 flex gap-1">
            {social.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="flex size-10 items-center justify-center text-white"
              >
                <Icon className="size-[26px]" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-3.5 font-sans text-base font-semibold tracking-[0.06em] text-[#e3e6e9] uppercase">
            Ventas
          </h4>
          <Link href="/proyectos" className={linkClass}>
            Proyectos
          </Link>
          <Link href="/ventas" className={linkClass}>
            Inmuebles nuevos
          </Link>
          <Link href="/ventas" className={linkClass}>
            Inmuebles usados
          </Link>
        </div>

        <div>
          <h4 className="mb-3.5 font-sans text-base font-semibold tracking-[0.06em] text-[#e3e6e9] uppercase">
            Mi cuenta
          </h4>
          <Link href="/acceso" className={linkClass}>
            Crear cuenta
          </Link>
          <Link href="/acceso?modo=login" className={linkClass}>
            Iniciar sesión
          </Link>
        </div>

        <div>
          <h4 className="mb-3.5 font-sans text-base font-semibold tracking-[0.06em] text-[#e3e6e9] uppercase">
            Ubicación y contacto
          </h4>
          <p className="py-1.5">Dirección: Carrera 29 #45-45</p>
          <p className="py-1.5">Ciudad: Bucaramanga</p>
          <p className="py-1.5">Departamento: Santander</p>
          <a
            href="https://wa.me/573222023280"
            aria-label="Escríbenos por WhatsApp al +57 322 202 3280"
            className={cn(linkClass, "flex items-center gap-2")}
          >
            <WhatsAppIcon className="size-[18px] shrink-0" />
            <span className="underline underline-offset-4">+57 322 202 3280</span>
          </a>
          <a
            href="mailto:contacto@serrano-inmobiliaria.com"
            className={cn(linkClass, "flex items-center gap-2")}
          >
            <Mail aria-hidden className="size-[18px] shrink-0" />
            <span className="underline underline-offset-4">contacto@serrano-inmobiliaria.com</span>
          </a>
        </div>
      </div>
      <div className="border-t border-[#3c4044] text-[13px]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-2.5 px-5 pt-5 pb-6 md:px-8">
          <span>© Serrano Inmobiliaria</span>
          <span className="flex gap-4">
            <a href="/terminos-de-uso/" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline underline-offset-4">Términos de uso</a>
            <a href="/politica-de-datos/" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline underline-offset-4">Política de privacidad</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
