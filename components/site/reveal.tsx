"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

/**
 * Aparición suave de las secciones y tarjetas del sitio al llegar a la pantalla (una sola vez, 10 px).
 * Solo se ocultan los bloques que están por debajo de lo que se ve; al terminar se limpian las clases
 * (así no queda ninguna capa que tape menús desplegables). Sin JavaScript o con "reducir movimiento", todo se ve normal.
 */
export function Reveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname.startsWith("/plataforma")) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const raiz = document.getElementById("contenido")
    if (!raiz) return

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          io.unobserve(el)
          requestAnimationFrame(() => el.classList.add("rv-in"))
          const limpiar = () => el.classList.remove("rv", "rv-in", "rv-paso", "rv-foto")
          el.addEventListener("transitionend", limpiar, { once: true })
          setTimeout(limpiar, 2400)
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )

    const alto = window.innerHeight
    const objetivos = raiz.querySelectorAll<HTMLElement>(
      ":scope section, :scope .grid > article, :scope ol > li, :scope dl.grid > div, :scope [data-foto]"
    )
    objetivos.forEach((el) => {
      // Las fotos grandes siempre se animan, aunque ya se vean al cargar (ventanas altas).
      if (!el.hasAttribute("data-foto") && el.getBoundingClientRect().top < alto) return
      // Tarjetas y pasos de un mismo grupo entran uno tras otro; los pasos, más pausados.
      const hermanos = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0
      const paso = el.tagName === "LI"
      el.style.setProperty("--rv-d", `${Math.min(hermanos, 5) * (paso ? 170 : 110)}ms`)
      el.classList.add("rv")
      if (paso) el.classList.add("rv-paso")
      if (el.hasAttribute("data-foto")) el.classList.add("rv-foto")
      io.observe(el)
    })

    return () => io.disconnect()
  }, [pathname])

  return null
}
