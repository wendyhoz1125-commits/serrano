/* Filtros del listado de ventas: viajan en la URL (así el buscador de la portada y las fichas de filtro coinciden). */
import type { Property } from "@/lib/data"

export type Filtros = {
  zona: string
  inmueble: string
  /** Precio en millones. */
  desde: number
  hasta: number
  hab: string
  banos: string
  /** Área en m². */
  areaDesde: number
  areaHasta: number
  car: string[]
}

export const PRECIO = { min: 100, max: 1500, step: 10 }
export const AREA = { min: 20, max: 500, step: 5 }

export const tiposInmueble = ["Casa", "Apartamento", "Local", "Lote"]

export const caracteristicas: [string, string[]][] = [
  [
    "Interior",
    [
      "Balcón",
      "Terraza",
      "Estudio",
      "Cocina integral",
      "Zona de ropas",
      "Cuarto de servicio",
      "Aire acondicionado",
      "Depósito",
    ],
  ],
  [
    "Edificio o conjunto",
    [
      "Parqueadero",
      "Ascensor",
      "Portería 24 horas",
      "Parqueadero de visitantes",
      "Planta eléctrica",
      "Admite mascotas",
    ],
  ],
  [
    "Zonas comunes",
    [
      "Zona social",
      "Piscina",
      "Gimnasio",
      "Parque infantil",
      "Salón comunal",
      "Zona BBQ",
      "Cancha múltiple",
      "Coworking",
    ],
  ],
]

export const sinFiltros: Filtros = {
  zona: "",
  inmueble: "",
  desde: PRECIO.min,
  hasta: PRECIO.max,
  hab: "",
  banos: "",
  areaDesde: AREA.min,
  areaHasta: AREA.max,
  car: [],
}

export function leerFiltros(q: { get(k: string): string | null }): Filtros {
  const num = (k: string, def: number) => Number(q.get(k)) || def
  return {
    zona: q.get("zona")?.trim() ?? "",
    inmueble: (q.get("inmueble") ?? "").split(" ")[0],
    desde: num("desde", PRECIO.min),
    hasta: num("hasta", PRECIO.max),
    hab: q.get("hab") ?? "",
    banos: q.get("banos") ?? "",
    areaDesde: num("area-desde", AREA.min),
    areaHasta: num("area-hasta", AREA.max),
    car: q.get("car")?.split(",").filter(Boolean) ?? [],
  }
}

export function escribirFiltros(f: Filtros, q = new URLSearchParams()) {
  if (f.zona) q.set("zona", f.zona)
  if (f.inmueble) q.set("inmueble", f.inmueble)
  if (f.desde > PRECIO.min) q.set("desde", String(f.desde))
  if (f.hasta < PRECIO.max) q.set("hasta", String(f.hasta))
  if (f.hab) q.set("hab", f.hab)
  if (f.banos) q.set("banos", f.banos)
  if (f.areaDesde > AREA.min) q.set("area-desde", String(f.areaDesde))
  if (f.areaHasta < AREA.max) q.set("area-hasta", String(f.areaHasta))
  if (f.car.length) q.set("car", f.car.join(","))
  return q
}

export const normaliza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/** "3" es exactamente tres; "4+" es cuatro o más. */
const cuenta = (valor: number, filtro: string) =>
  !filtro ||
  (filtro.endsWith("+") ? valor >= parseInt(filtro) : valor === Number(filtro))

export function cumple(p: Property, f: Filtros) {
  const millones = p.price / 1_000_000
  const tiene = normaliza([...p.features, ...p.nearby].join(" | "))
  return (
    (!f.zona ||
      normaliza(`${p.name} ${p.city} ${p.address}`).includes(
        normaliza(f.zona)
      )) &&
    (!f.inmueble || p.name.startsWith(f.inmueble)) &&
    (f.desde <= PRECIO.min || millones >= f.desde) &&
    (f.hasta >= PRECIO.max || millones <= f.hasta) &&
    cuenta(p.beds, f.hab) &&
    cuenta(p.baths, f.banos) &&
    (f.areaDesde <= AREA.min || p.area >= f.areaDesde) &&
    (f.areaHasta >= AREA.max || p.area <= f.areaHasta) &&
    f.car.every((c) =>
      c === "Parqueadero" ? p.parking > 0 : tiene.includes(normaliza(c))
    )
  )
}
