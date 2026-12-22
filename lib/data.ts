/* Datos de ejemplo (los mismos de las láminas de Claude Design). Se reemplazan por la API real más adelante. */

export type Property = {
  id: string
  name: string
  city: string
  type: "Nuevo" | "Usado"
  price: number
  beds: number
  baths: number
  area: number
  parking: number
  tone: number
  code: string
  /** Contrato con exclusividad: sale de primero en la búsqueda. */
  featured?: boolean
  address: string
  description: string
  features: string[]
  nearby: string[]
}

export type Typology = {
  name: string
  area: number
  beds: number
  baths: number
  price: number
  description: string
}

export type Stage = "Sobre planos" | "En construcción" | "Entrega inmediata"

/** Plan de pago que configura cada proyecto al publicarse. */
export type PlanPagos = {
  /** Valor fijo con el que se separa una unidad; hace parte de la cuota inicial. */
  separacion: number
  /** Cuota inicial mínima, como parte del precio. */
  cuotaInicial: number
  /** Cuotas mensuales en que se paga el resto de la cuota inicial. */
  cuotas: number
}

export type Project = {
  id: string
  name: string
  developer: string
  city: string
  stage: Stage
  areaRange: string
  bedsRange: string
  delivery: string
  priceFrom: number
  tone: number
  address: string
  towers: number
  description: string
  amenities: string[]
  typologies: Typology[]
  /** Los pisos altos cuestan más: desde cuál y cuánto (0.05 = 5 %). Lo define cada proyecto; sin dato, todos cuestan igual. */
  pisosAltos?: { desde: number; aumento: number }
  plan: PlanPagos
  mapPin: { left: number; top: number }
}

export const properties: Property[] = [
  {
    id: "casa-los-cambulos",
    name: "Casa Los Cámbulos",
    city: "Floridablanca, Santander",
    type: "Nuevo",
    price: 890_000_000,
    beds: 4,
    baths: 3,
    area: 210,
    parking: 2,
    tone: 0,
    code: "SR-1042",
    featured: true,
    address: "Conjunto Los Cámbulos, Floridablanca, Santander",
    description:
      "Casa de dos pisos en conjunto cerrado de Floridablanca, a pocos minutos de Cañaveral. Cuatro habitaciones con closet, tres baños, cocina integral, zona de lavandería y garaje para dos vehículos. Cuenta con jardín interior, zona social y portería las 24 horas.",
    features: [
      "Cocina integral",
      "Zona de lavandería",
      "Jardín interior",
      "Garaje para 2 vehículos",
      "Portería 24 horas",
      "Zona social del conjunto",
    ],
    nearby: [
      "Parque a 3 minutos",
      "Centro comercial a 5 minutos",
      "Colegios a 8 minutos",
      "Transporte público a 4 minutos",
    ],
  },
  {
    id: "casa-conjunto-canaveral",
    name: "Casa Conjunto Cañaveral",
    city: "Floridablanca, Santander",
    type: "Usado",
    price: 620_000_000,
    beds: 3,
    baths: 2,
    area: 150,
    parking: 1,
    tone: 1,
    code: "SR-1038",
    address: "Conjunto Cañaveral, Floridablanca, Santander",
    description:
      "Casa en conjunto cerrado, bien conservada, con sala-comedor amplia, tres habitaciones y patio. Cerca de colegios, comercio y vías principales.",
    features: [
      "Sala-comedor amplia",
      "Patio",
      "Cocina semiintegral",
      "Garaje cubierto",
      "Portería 24 horas",
      "Zona de juegos",
    ],
    nearby: [
      "Colegios a 5 minutos",
      "Centro comercial a 7 minutos",
      "Parque a 4 minutos",
      "Transporte público a 3 minutos",
    ],
  },
  {
    id: "casa-villa-campestre",
    name: "Casa Villa Campestre",
    city: "Girón, Santander",
    type: "Nuevo",
    price: 735_000_000,
    beds: 3,
    baths: 3,
    area: 165,
    parking: 2,
    tone: 2,
    code: "SR-1051",
    address: "Villa Campestre, Girón, Santander",
    description:
      "Casa campestre nueva en Girón, con lote amplio, tres habitaciones con baño y zona social con asador. Entorno tranquilo y fácil acceso a la vía principal.",
    features: [
      "Lote amplio",
      "Zona de asador",
      "Habitaciones con baño",
      "Garaje para 2 vehículos",
      "Cocina integral",
      "Zona verde",
    ],
    nearby: [
      "Vía principal a 3 minutos",
      "Supermercado a 6 minutos",
      "Colegios a 9 minutos",
      "Parque a 5 minutos",
    ],
  },
  {
    id: "casa-lagos-del-cacique",
    name: "Casa Lagos del Cacique",
    city: "Bucaramanga, Santander",
    type: "Usado",
    price: 980_000_000,
    beds: 4,
    baths: 3,
    area: 280,
    parking: 3,
    tone: 3,
    code: "SR-0142",
    address: "Lagos del Cacique, Bucaramanga, Santander",
    description:
      "Casa de tres niveles en Lagos del Cacique, con estudio, terraza y garaje para tres vehículos. Acabados cuidados y excelente ubicación.",
    features: [
      "Estudio",
      "Terraza",
      "Garaje para 3 vehículos",
      "Cocina integral",
      "Zona de lavandería",
      "Vigilancia 24 horas",
    ],
    nearby: [
      "Centro comercial a 4 minutos",
      "Clínica a 6 minutos",
      "Colegios a 6 minutos",
      "Transporte público a 3 minutos",
    ],
  },
  {
    id: "casa-terrazas-de-ruitoque",
    name: "Casa Terrazas de Ruitoque",
    city: "Floridablanca, Santander",
    type: "Usado",
    price: 1_250_000_000,
    beds: 4,
    baths: 4,
    area: 320,
    parking: 3,
    tone: 1,
    code: "SR-0131",
    featured: true,
    address: "Terrazas de Ruitoque, Floridablanca, Santander",
    description:
      "Casa campestre en Terrazas de Ruitoque, con vista a la montaña, piscina privada y zona social. Cuatro alcobas con baño y garaje para tres vehículos.",
    features: [
      "Piscina privada",
      "Zona social",
      "Terraza con vista",
      "Garaje para 3 vehículos",
      "Cocina integral",
      "Portería 24 horas",
    ],
    nearby: [
      "Club campestre a 5 minutos",
      "Colegios a 12 minutos",
      "Centro comercial a 15 minutos",
      "Vía principal a 3 minutos",
    ],
  },
  {
    id: "apartamento-cabecera",
    name: "Apartamento Cabecera",
    city: "Bucaramanga, Santander",
    type: "Nuevo",
    price: 420_000_000,
    beds: 2,
    baths: 2,
    area: 72,
    parking: 1,
    tone: 4,
    code: "SR-0138",
    address: "Cabecera, Bucaramanga, Santander",
    description:
      "Apartamento nuevo en Cabecera, con dos habitaciones, balcón y zonas comunes con gimnasio y salón social.",
    features: [
      "Balcón",
      "Gimnasio",
      "Salón social",
      "Parqueadero cubierto",
      "Ascensor",
      "Portería 24 horas",
    ],
    nearby: [
      "Parque San Pío a 5 minutos",
      "Centro comercial a 4 minutos",
      "Colegios a 7 minutos",
      "Transporte público a 2 minutos",
    ],
  },
  {
    id: "apartamento-provenza",
    name: "Apartamento Provenza",
    city: "Bucaramanga, Santander",
    type: "Usado",
    price: 540_000_000,
    beds: 3,
    baths: 2,
    area: 110,
    parking: 1,
    tone: 5,
    code: "SR-1047",
    address: "Provenza, Bucaramanga, Santander",
    description:
      "Apartamento amplio en Provenza, con tres habitaciones, cocina abierta y vista despejada. Edificio con ascensor y zona social.",
    features: [
      "Cocina abierta",
      "Vista despejada",
      "Ascensor",
      "Zona social",
      "Parqueadero cubierto",
      "Portería 24 horas",
    ],
    nearby: [
      "Centro comercial a 6 minutos",
      "Colegios a 5 minutos",
      "Parque a 4 minutos",
      "Transporte público a 3 minutos",
    ],
  },
]

const commonAmenities = [
  "Piscina para adultos y niños",
  "Gimnasio dotado",
  "Salón social",
  "Zona de juegos infantiles",
  "Zona BBQ",
  "Coworking",
  "Parqueadero de visitantes",
  "Portería 24 horas",
  "Senderos y zonas verdes",
  "Parqueadero de bicicletas",
  "Terraza panorámica",
  "Zona de mascotas",
]

const typologiesFor = (from: number): Typology[] => [
  {
    name: "Tipo A",
    area: 82,
    beds: 3,
    baths: 2,
    price: from,
    description:
      "Sala-comedor, cocina abierta, zona de ropas, tres alcobas, dos baños y balcón.",
  },
  {
    name: "Tipo B",
    area: 94,
    beds: 3,
    baths: 3,
    price: Math.round((from * 1.136) / 1_000_000) * 1_000_000,
    description:
      "Sala-comedor amplia, cocina independiente, alcoba principal con vestier y balcón.",
  },
  {
    name: "Tipo C",
    area: 108,
    beds: 3,
    baths: 3,
    price: Math.round((from * 1.3) / 1_000_000) * 1_000_000,
    description:
      "Sala-comedor con doble altura parcial, estudio, tres alcobas y terraza propia.",
  },
]

export const projects: Project[] = [
  {
    id: "reserva-de-piedecuesta",
    name: "Reserva de Piedecuesta",
    developer: "Constructora Prisma",
    city: "Piedecuesta, Santander",
    stage: "Sobre planos",
    areaRange: "62 a 108 m²",
    bedsRange: "2 a 3 hab.",
    delivery: "Entrega dic. 2027",
    priceFrom: 345_000_000,
    tone: 1,
    address: "Carrera 8 con Calle 12, Piedecuesta, Santander",
    towers: 2,
    description:
      "Proyecto de dos torres en Piedecuesta, a pocos minutos del casco urbano y de las principales vías. Apartamentos de dos y tres alcobas, con balcón y zonas comunes pensadas para el día a día de la familia. Hoy está en etapa de planos.",
    amenities: commonAmenities,
    typologies: [
      {
        name: "Tipo A",
        area: 62,
        beds: 2,
        baths: 2,
        price: 345_000_000,
        description:
          "Sala-comedor, cocina abierta, zona de ropas, dos alcobas, dos baños y balcón.",
      },
      {
        name: "Tipo B",
        area: 85,
        beds: 3,
        baths: 2,
        price: 450_000_000,
        description:
          "Sala-comedor amplia, cocina independiente, tres alcobas, depósito y balcón.",
      },
      {
        name: "Tipo C",
        area: 108,
        beds: 3,
        baths: 3,
        price: 590_000_000,
        description:
          "Sala-comedor, cocina independiente, tres alcobas, cuarto de servicio y terraza propia.",
      },
    ],
    pisosAltos: { desde: 7, aumento: 0.049 },
    plan: { separacion: 5_000_000, cuotaInicial: 0.3, cuotas: 24 },
    mapPin: { left: 28, top: 50 },
  },
  {
    id: "altavista-sky",
    name: "Altavista Sky",
    developer: "Constructora Altura",
    city: "Bucaramanga, Santander",
    stage: "En construcción",
    areaRange: "54 a 96 m²",
    bedsRange: "2 a 3 hab.",
    delivery: "Entrega jun. 2027",
    priceFrom: 410_000_000,
    tone: 3,
    address: "Calle 45 con Carrera 33, Bucaramanga, Santander",
    towers: 1,
    description:
      "Torre residencial en Bucaramanga con vista panorámica, apartamentos de dos y tres alcobas y zonas comunes en terraza. La obra avanza según el cronograma.",
    amenities: commonAmenities,
    typologies: typologiesFor(410_000_000),
    pisosAltos: { desde: 9, aumento: 0.03 },
    plan: { separacion: 6_000_000, cuotaInicial: 0.3, cuotas: 24 },
    mapPin: { left: 66, top: 24 },
  },
  {
    id: "parque-canaveral",
    name: "Parque Cañaveral",
    developer: "Constructora Roble",
    city: "Floridablanca, Santander",
    stage: "Entrega inmediata",
    areaRange: "70 a 110 m²",
    bedsRange: "3 hab.",
    delivery: "Listo para habitar",
    priceFrom: 520_000_000,
    tone: 0,
    address: "Carrera 25 con Calle 10, Floridablanca, Santander",
    towers: 3,
    description:
      "Conjunto terminado en Floridablanca, con apartamentos de tres alcobas listos para habitar y zonas comunes completas.",
    amenities: commonAmenities,
    typologies: typologiesFor(520_000_000),
    plan: { separacion: 8_000_000, cuotaInicial: 0.3, cuotas: 12 },
    mapPin: { left: 42, top: 34 },
  },
  {
    id: "mirador-del-sol",
    name: "Mirador del Sol",
    developer: "Constructora Prisma",
    city: "Girón, Santander",
    stage: "Sobre planos",
    areaRange: "48 a 70 m²",
    bedsRange: "1 a 2 hab.",
    delivery: "Entrega mar. 2028",
    priceFrom: 265_000_000,
    tone: 2,
    address: "Calle 30 con Carrera 15, Girón, Santander",
    towers: 2,
    description:
      "Proyecto de apartamentos compactos en Girón, ideal para primera vivienda, con zonas comunes y buena conexión vial.",
    amenities: commonAmenities,
    typologies: typologiesFor(265_000_000),
    plan: { separacion: 4_000_000, cuotaInicial: 0.3, cuotas: 36 },
    mapPin: { left: 80, top: 44 },
  },
  {
    id: "vista-real",
    name: "Vista Real",
    developer: "Constructora Altura",
    city: "Bucaramanga, Santander",
    stage: "En construcción",
    areaRange: "60 a 88 m²",
    bedsRange: "2 a 3 hab.",
    delivery: "Entrega nov. 2026",
    priceFrom: 380_000_000,
    tone: 5,
    address: "Carrera 27 con Calle 52, Bucaramanga, Santander",
    towers: 1,
    description:
      "Torre en construcción cerca de la entrega, con apartamentos de dos y tres alcobas y excelente ubicación.",
    amenities: commonAmenities,
    typologies: typologiesFor(380_000_000),
    pisosAltos: { desde: 7, aumento: 0.049 },
    plan: { separacion: 6_000_000, cuotaInicial: 0.3, cuotas: 12 },
    mapPin: { left: 22, top: 68 },
  },
  {
    id: "alameda-29",
    name: "Alameda 29",
    developer: "Constructora Roble",
    city: "Bucaramanga, Santander",
    stage: "Entrega inmediata",
    areaRange: "45 a 68 m²",
    bedsRange: "1 a 2 hab.",
    delivery: "Listo para habitar",
    priceFrom: 295_000_000,
    tone: 4,
    address: "Carrera 29 con Calle 48, Bucaramanga, Santander",
    towers: 1,
    description:
      "Edificio terminado en el centro de Bucaramanga, con apartamentos de una y dos alcobas listos para habitar.",
    amenities: commonAmenities,
    typologies: typologiesFor(295_000_000),
    plan: { separacion: 4_000_000, cuotaInicial: 0.3, cuotas: 12 },
    mapPin: { left: 58, top: 72 },
  },
]

export const getProperty = (id: string) => properties.find((p) => p.id === id)
export const getProject = (id: string) => projects.find((p) => p.id === id)
