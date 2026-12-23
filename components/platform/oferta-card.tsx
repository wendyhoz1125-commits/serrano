import { EstadoBadge, type EstadoTarjeta } from "@/components/platform/parts"
import Link from "@/components/site/link"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Card de oferta (compra y venta): estado, nombre y tipo, valor al lado, etapa y
    plazo debajo y el botón al frente. «Continuar» si a la persona le toca hacer
    algo; «Ver» si no. */
export function OfertaCard({
  medio,
  estado,
  nombre,
  nombreHref,
  nivel: Titulo = "h3",
  tipo,
  monto,
  linea,
  href,
  continuar,
  className,
  marca,
}: {
  /** Foto (compra) o iniciales (venta). */
  medio: React.ReactNode
  estado: EstadoTarjeta
  nombre: string
  /** Detalle de la oferta, cuando el botón lleva a otro paso. */
  nombreHref?: string
  nivel?: "h2" | "h3"
  tipo: string
  monto: number
  linea: string
  href: string
  continuar: boolean
  className?: string
  /** La que explica el recorrido guiado. */
  marca?: boolean
}) {
  return (
    <Card
      data-recorrido={marca ? "oferta" : undefined}
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-5 px-6 py-5 text-base max-sm:grid-cols-1 max-sm:px-5",
        className
      )}
    >
      {medio}
      <div className="flex min-w-0 flex-col items-start gap-2.5">
        <EstadoBadge estado={estado} />
        <div className="grid grid-cols-[minmax(0,320px)_auto] items-center justify-start gap-x-8 gap-y-1.5 self-stretch max-lg:grid-cols-[minmax(0,1fr)_auto] max-sm:grid-cols-1">
          <div className="flex min-w-0 flex-col gap-0.5">
            <Titulo className="text-[22px]">
              {nombreHref ? (
                <Link
                  href={nombreHref}
                  className="underline-offset-4 hover:underline"
                >
                  {nombre}
                </Link>
              ) : (
                nombre
              )}
            </Titulo>
            <span className="text-muted-foreground">{tipo}</span>
          </div>
          <b className="font-heading text-[22px] font-semibold whitespace-nowrap">
            {formatCOP(monto)}
          </b>
        </div>
        <p className="text-accent-foreground">{linea}</p>
      </div>
      <Link
        href={href}
        className={cn(
          buttonVariants({ variant: continuar ? "default" : "outline" }),
          "min-w-36 max-sm:w-full"
        )}
      >
        {continuar ? "Continuar" : "Ver"}
      </Link>
    </Card>
  )
}
