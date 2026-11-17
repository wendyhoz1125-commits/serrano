export type Moneda = "COP" | "USD"
export const CLAVE_MONEDA = "serrano:moneda"
/** Tasa de ejemplo: 1 dólar = 4.000 pesos colombianos. */
export const TASA_USD = 4000

/* La moneda activa se guarda aparte para que las funciones de formato (que no son componentes) la lean. */
let actual: Moneda = "COP"
export const monedaActual = () => actual
export const fijarMoneda = (m: Moneda) => {
  actual = m
}

export function leerMoneda(): Moneda {
  try {
    return localStorage.getItem(CLAVE_MONEDA) === "USD" ? "USD" : "COP"
  } catch {
    return "COP"
  }
}
