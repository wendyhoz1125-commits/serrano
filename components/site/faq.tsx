import { Plus } from "lucide-react"

/** Preguntas frecuentes con <details>: accesibles por teclado y sin JavaScript. */
export function Faq({
  items,
  abiertas = false,
}: {
  items: [string, string][]
  abiertas?: boolean
}) {
  return (
    <div className="divide-y-2 divide-border rounded-xl border border-border">
      {items.map(([q, a]) => (
        <details key={q} open={abiertas} className="group px-5 py-1">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
            {q}
            <Plus
              aria-hidden
              className="size-5 flex-none transition-transform duration-150 group-open:rotate-45"
            />
          </summary>
          <p className="pb-4 text-foreground">{a}</p>
        </details>
      ))}
    </div>
  )
}
