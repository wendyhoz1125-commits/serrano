import Image from "next/image"

import { cn } from "@/lib/utils"

/* Fotos de muestra hasta que haya fotos reales de cada inmueble.
   Se reparten de forma variada (siempre la misma para cada tono, para que
   servidor y navegador coincidan). */
const muestras = [
  { src: "/fotos/muestra-2.jpg", pos: "center 55%" }, // casa moderna
  { src: "/fotos/muestra-4.jpg", pos: "center 60%" }, // edificios
  { src: "/fotos/muestra-1.jpg", pos: "center 60%" }, // casa colonial
  { src: "/fotos/muestra-3.jpg", pos: "center 60%" }, // apartamento por dentro
  { src: "/fotos/muestra-5.jpg", pos: "center 62%" }, // torre
]
const orden = [1, 3, 0, 2, 4, 2]

export function Photo({
  tone = 0,
  label,
  className,
  children,
}: {
  tone?: number
  label: string
  className?: string
  children?: React.ReactNode
}) {
  const m = muestras[orden[Math.abs(tone) % orden.length]]
  return (
    <div className={cn("photo-zoom absolute inset-0", className)}>
      <Image
        src={m.src}
        alt={label}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        style={{ objectPosition: m.pos }}
        className="object-cover"
      />
      {children}
    </div>
  )
}
