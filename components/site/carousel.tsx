"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** Carrusel con desplazamiento suave: arrastra o desliza en móvil, flechas en pantalla y teclado. */
export function Carousel({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  const track = useRef<HTMLUListElement>(null)
  const [prev, setPrev] = useState(false)
  const [next, setNext] = useState(true)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setPrev(el.scrollLeft > 8)
    setNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    update()
    const el = track.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [update])

  function go(dir: 1 | -1) {
    const el = track.current
    if (!el) return
    const item = el.querySelector<HTMLElement>("li")
    const step = (item?.offsetWidth ?? el.clientWidth) + 24
    el.scrollBy({ left: dir * step, behavior: "smooth" })
  }

  const arrow =
    "flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-input bg-background text-foreground transition-[background-color,border-color,opacity] duration-150 hover:border-primary hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-input disabled:hover:bg-background"

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1)
        if (e.key === "ArrowLeft") go(-1)
      }}
    >
      <ul
        ref={track}
        onScroll={update}
        tabIndex={0}
        aria-label={label}
        className="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-6 overflow-x-auto scroll-smooth px-1 pb-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
      >
        {Array.isArray(children)
          ? children.map((c, i) => <Slide key={i}>{c}</Slide>)
          : children}
      </ul>
      <div className="mt-2 flex justify-end gap-3">
        <button
          type="button"
          aria-label="Anterior"
          disabled={!prev}
          onClick={() => go(-1)}
          className={arrow}
        >
          <ChevronLeft aria-hidden className="size-5" strokeWidth={2.4} />
        </button>
        <button
          type="button"
          aria-label="Siguiente"
          disabled={!next}
          onClick={() => go(1)}
          className={arrow}
        >
          <ChevronRight aria-hidden className="size-5" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  )
}

function Slide({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <li
      className={cn(
        "flex w-[85%] flex-none snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] [&>*]:w-full",
        className
      )}
    >
      {children}
    </li>
  )
}
