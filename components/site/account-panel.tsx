"use client"

import Link from "@/components/site/link"
import { useRouter, useSearchParams } from "next/navigation"

import { Container } from "@/components/site/blocks"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cerrarSesion, useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

const comprar = {
  stats: [
    ["Visitas agendadas", "Ver visitas →", "/ventas"],
    ["Negociaciones", "Ver negociaciones →", "/ventas"],
  ],
  paso: "Explora los inmuebles y agenda tu primera visita.",
  cta: ["Explorar inmuebles", "/ventas"],
  tabla: {
    titulo: "Mis visitas",
    cols: ["Inmueble", "Fecha y hora", "Estado"],
    filas: [
      [
        "Casa Los Cámbulos · Floridablanca",
        "Vie 13 nov · 4:15 p. m.",
        "Pendiente de confirmar",
      ],
      [
        "Apartamento Cabecera · Bucaramanga",
        "Lun 9 nov · 11:15 a. m.",
        "Confirmada",
      ],
    ],
  },
}

const vender = {
  stats: [
    ["Mis inmuebles", "Ver mis inmuebles →", "/publicar"],
    ["Fotos pendientes", "Subir fotos →", "/publicar"],
    ["Ofertas recibidas", "Ver ofertas →", "/publicar"],
  ],
  paso: "Registra los datos de tu inmueble, sube las fotos.",
  cta: ["Publicar inmueble", "/publicar"],
  tabla: {
    titulo: "Mis publicaciones",
    cols: ["Inmueble", "Fotos", "Estado"],
    filas: [
      ["Apartamento El Prado · Bucaramanga", "Fotos subidas", "Validación"],
      [
        "Casa Terrazas de Ruitoque · Floridablanca",
        "8 fotos subidas",
        "Publicado",
      ],
    ],
  },
}

export function AccountPanel() {
  const router = useRouter()
  const params = useSearchParams()
  const nombre = useNombre()
  const modo = params.get("modo") === "vender" ? "vender" : "comprar"
  const d = modo === "vender" ? vender : comprar

  if (!nombre) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-start justify-center gap-5 py-20">
        <h1 className="text-[clamp(29px,3.6vw,38px)]">Mi cuenta</h1>
        <p className="max-w-[560px] text-lg">
          Inicia sesión o crea tu cuenta para ver tus visitas, ofertas e
          inmuebles.
        </p>
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link href="/acceso" className={buttonVariants()}>
            Crear mi cuenta
          </Link>
          <Link
            href="/acceso?modo=login"
            className={buttonVariants({ variant: "outline" })}
          >
            Iniciar sesión
          </Link>
        </div>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[clamp(28px,3.6vw,38px)]">Hola, {nombre}</h1>
          <p className="mt-2 text-lg">
            Elige qué quieres hacer. Con tu cuenta puedes comprar y vender.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            cerrarSesion()
            router.push("/")
          }}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "cursor-pointer"
          )}
        >
          Cerrar sesión
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Qué quieres hacer"
        className="mt-8 grid max-w-[520px] grid-cols-2 border-b-2 border-border"
      >
        {(
          [
            ["comprar", "Quiero comprar", "/cuenta"],
            ["vender", "Quiero vender", "/cuenta?modo=vender"],
          ] as const
        ).map(([m, label, href]) => (
          <Link
            key={m}
            role="tab"
            aria-selected={modo === m}
            href={href}
            className={cn(
              "-mb-0.5 border-b-4 border-transparent py-3 text-center font-semibold text-muted-foreground transition-colors hover:text-foreground",
              modo === m && "border-primary text-foreground"
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
        {d.stats.map(([t, a, href]) => (
          <div
            key={t}
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6"
          >
            <span className="font-semibold text-muted-foreground">{t}</span>
            <b className="font-heading text-5xl leading-none">0</b>
            <Link href={href} className="mt-2 font-semibold underline">
              {a}
            </Link>
          </div>
        ))}
      </div>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-xl bg-accent p-7">
        <div>
          <h2 className="text-2xl">Tu siguiente paso</h2>
          <p className="mt-1">{d.paso}</p>
        </div>
        <Link href={d.cta[1]} className={buttonVariants({ size: "lg" })}>
          {d.cta[0]}
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">{d.tabla.titulo}</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-accent">
              <tr>
                {d.tabla.cols.map((c) => (
                  <th key={c} scope="col" className="px-5 py-3 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-border">
              {d.tabla.filas.map((f) => (
                <tr key={f[0]}>
                  <th scope="row" className="px-5 py-4 font-semibold">
                    {f[0]}
                  </th>
                  <td className="px-5 py-4">{f[1]}</td>
                  <td className="px-5 py-4">
                    <Badge>{f[2]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Container>
  )
}
