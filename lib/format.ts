import { TASA_USD, monedaActual } from "@/lib/moneda"

/** $ 890.000.000 (o US$ 222.500 si la moneda elegida es dólares). */
export function formatCOP(value: number) {
  if (monedaActual() === "USD")
    return `US$ ${Math.round(value / TASA_USD).toLocaleString("es-CO")}`
  return `$ ${Math.round(value).toLocaleString("es-CO")}`
}

/** $ 890 M (o US$ 222 mil / US$ 1,2 M en dólares) */
export function formatMillions(value: number) {
  if (monedaActual() === "USD") {
    const usd = value / TASA_USD
    return usd >= 1_000_000
      ? `US$ ${(usd / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`
      : `US$ ${Math.round(usd / 1000).toLocaleString("es-CO")} mil`
  }
  const m = value / 1_000_000
  return `$ ${m.toLocaleString("es-CO", { maximumFractionDigits: 0 })} M`
}
