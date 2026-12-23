/* Filtros de los listados de usados y de proyectos: viajan en la URL (así el buscador de la portada y las fichas de filtro coinciden). */
import { projects, type Project, type Property } from "@/lib/data"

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
  /** Solo en proyectos. */
  etapa: string
  constructora: string
  /** Año de entrega. */
  entrega: string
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

export const etapas = ["Sobre planos", "En construcción", "Entrega inmediata"]

export const constructoras = [...new Set(projects.map((p) => p.developer))]

/** Año de "Entrega dic. 2027"; los que ya están listos no tienen. */
const anioEntrega = (p: Project) => p.delivery.match(/\d{4}/)?.[0] ?? ""

export const aniosEntrega = [...new Set(projects.map(anioEntrega))]
  .filter(Boolean)
  .sort()

export const zonasComunes: [string, string[]][] = [
  [
    "Para disfrutar",
    [
      "Piscina",
      "Gimnasio",
      "Salón social",
      "Juegos infantiles",
      "Zona BBQ",
      "Coworking",
      "Terraza",
      "Zonas verdes",
    ],
  ],
  [
    "Servicios",
    [
      "Portería 24 horas",
      "Parqueadero de visitantes",
      "Parqueadero de bicicletas",
      "Zona de mascotas",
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
  etapa: "",
  constructora: "",
  entrega: "",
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
    etapa: etapas.find((e) => e === q.get("etapa")) ?? "",
    constructora: q.get("constructora") ?? "",
    entrega: q.get("entrega") ?? "",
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
  if (f.etapa) q.set("etapa", f.etapa)
  if (f.constructora) q.set("constructora", f.constructora)
  if (f.entrega) q.set("entrega", f.entrega)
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

/** "62 a 108 m²" → [62, 108]; "3 hab." → [3, 3]. */
const extremos = (texto: string): [number, number] => {
  const n = texto.match(/\d+/g)?.map(Number) ?? [0]
  return [n[0], n[n.length - 1]]
}

/** Un proyecto cumple si alguna de sus unidades puede cumplir. */
export function cumpleProyecto(p: Project, f: Filtros) {
  const millones = p.priceFrom / 1_000_000
  const [habMin, habMax] = extremos(p.bedsRange)
  const [areaMin, areaMax] = extremos(p.areaRange)
  const hab = parseInt(f.hab)
  const tiene = normaliza(p.amenities.join(" | "))
  return (
    (!f.zona ||
      normaliza(`${p.name} ${p.city} ${p.address}`).includes(
        normaliza(f.zona)
      )) &&
    (!f.etapa || p.stage === f.etapa) &&
    (!f.constructora || p.developer === f.constructora) &&
    (!f.entrega || anioEntrega(p) === f.entrega) &&
    (f.desde <= PRECIO.min || millones >= f.desde) &&
    (f.hasta >= PRECIO.max || millones <= f.hasta) &&
    (!f.hab || (habMax >= hab && (f.hab.endsWith("+") || habMin <= hab))) &&
    (f.areaDesde <= AREA.min || areaMax >= f.areaDesde) &&
    (f.areaHasta >= AREA.max || areaMin <= f.areaHasta) &&
    f.car.every((c) => tiene.includes(normaliza(c)))
  )
}
