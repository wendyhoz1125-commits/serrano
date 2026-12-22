import type { Metadata } from "next"
import { notFound } from "next/navigation"

import {
  EstadoCreada,
  EstadoPublicacion,
} from "@/components/platform/estado-publicacion"
import { formatCOP } from "@/lib/format"
import { getPublicacion, publicaciones, type Publicacion } from "@/lib/ofertas"
import type { Seccion } from "@/lib/publicaciones"

export const metadata: Metadata = { title: "Estado de la publicación" }

/* «creada» sirve a todas las publicaciones hechas en el navegador (?id=…). */
export function generateStaticParams() {
  // La rechazada tiene su propia pantalla (vender/no-aprobada).
  return [
    ...publicaciones
      .filter((p) => p.estado !== "Rechazado")
      .map((p) => ({ id: p.id })),
    { id: "creada" },
  ]
}

/** Datos de ejemplo, en el mismo orden de los pasos del asistente. Solo se muestran: nada se edita aquí. */
function secciones(p: Publicacion): Seccion[] {
  if (p.tipo === "proyecto") {
    return [
      {
        titulo: "Proyecto",
        items: [
          ["Nombre", p.nombre],
          ["Constructora", "Constructora Prisma"],
          ["Etapa", "Sobre planos"],
          ["Entrega", "Diciembre de 2027"],
          ["Ciudad", p.ciudad.split(",")[0]],
          ["Torres y pisos", "2 torres · 12 pisos"],
        ],
      },
      {
        titulo: "Tipologías y precios",
        items: [
          ["Tipologías", "3"],
          ["Inmuebles en total", "94"],
          ["Precio desde", formatCOP(p.precio)],
          ["Separación", formatCOP(5_000_000)],
          ["Cuota inicial", "30 %"],
          ["Cuotas durante la obra", "24"],
        ],
      },
      {
        titulo: "Contacto y representante",
        items: [
          ["Contacto", "Camila Rodríguez"],
          ["Teléfono", "300 123 4567"],
          ["Representante legal", "Tú"],
        ],
      },
      {
        titulo: "Documentos y fotografías",
        items: [
          ["Documentos", "8 de 8 subidos"],
          ["Fotografías", "12 subidas"],
        ],
      },
    ]
  }
  const tipo = p.nombre.split(" ")[0]
  const barrio = p.nombre.includes(" en ")
    ? p.nombre.split(" en ").slice(1).join(" en ")
    : p.nombre
  return [
    {
      titulo: "Inmueble",
      items: [
        ["Tipo", tipo],
        ["Ciudad", p.ciudad.split(",")[0]],
        ["Barrio", barrio],
        ["Área construida", "120 m²"],
        ["Habitaciones", "3"],
        ["Baños", "2"],
        ["Parqueaderos", "2"],
        ["Año de construcción", "2015"],
      ],
    },
    {
      titulo: "Precio y disponibilidad",
      items: [
        ["Precio de venta", formatCOP(p.precio)],
        ["Administración", formatCOP(420_000)],
        ["Situación", "Libre de deuda"],
        ["Disponibilidad", "Habitado por el propietario"],
      ],
    },
    {
      titulo: "Contacto y propietario",
      items: [
        ["Contacto", "Camila Rodríguez"],
        ["Teléfono", "300 123 4567"],
        ["Propietario", "Tú"],
      ],
    },
    {
      titulo: "Documentos y fotografías",
      items: [
        ["Documentos", "5 de 5 subidos"],
        ["Fotografías", "8 subidas"],
      ],
    },
  ]
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (id === "creada") return <EstadoCreada />
  const p = getPublicacion(id)
  if (!p) notFound()
  return <EstadoPublicacion id={id} secciones={secciones(p)} />
}
