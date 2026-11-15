/** $ 890.000.000 */
export function formatCOP(value: number) {
  return `$ ${Math.round(value).toLocaleString("es-CO")}`
}

/** $ 890 M */
export function formatMillions(value: number) {
  const m = value / 1_000_000
  return `$ ${m.toLocaleString("es-CO", { maximumFractionDigits: 0 })} M`
}
