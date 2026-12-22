"use client"

import Link from "@/components/site/link"
import { Check } from "lucide-react"
import { useState } from "react"

import { Container } from "@/components/site/blocks"
import { conIdentidad } from "@/components/site/access-modal"
import { buttonVariants } from "@/components/ui/button"
import { Field, Input, Label, Select } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const pasos = ["Datos", "Fotos", "Resumen", "Listo"]
const MIN_FOTOS = 5

type Datos = {
  tipo: string
  ciudad: string
  direccion: string
  precio: string
  area: string
  habitaciones: string
}

export function PublishWizard() {
  const [paso, setPaso] = useState(0)
  const [datos, setDatos] = useState<Datos>({
    tipo: "",
    ciudad: "",
    direccion: "",
    precio: "",
    area: "",
    habitaciones: "",
  })
  const [errores, setErrores] = useState<Partial<Record<keyof Datos, string>>>({})
  const [opcion, setOpcion] = useState<"subir" | "sesion">("subir")
  const [fotos, setFotos] = useState<string[]>([])
  const [fecha, setFecha] = useState("")
  const [hora, setHora] = useState("")
  const [errFotos, setErrFotos] = useState("")

  function set<K extends keyof Datos>(k: K, v: string) {
    setDatos((d) => ({ ...d, [k]: v }))
  }

  function validarDatos() {
    const e: Partial<Record<keyof Datos, string>> = {}
    if (!datos.tipo) e.tipo = "Elige el tipo de inmueble."
    if (datos.ciudad.trim().length < 2) e.ciudad = "Escribe la ciudad."
    if (datos.direccion.trim().length < 5) e.direccion = "Escribe la dirección."
    if (!(Number(datos.precio) > 0)) e.precio = "Escribe el precio en pesos."
    if (!(Number(datos.area) > 0)) e.area = "Escribe el área en m²."
    setErrores(e)
    return Object.keys(e).length === 0
  }

  function validarFotos() {
    if (opcion === "subir" && fotos.length < MIN_FOTOS) {
      setErrFotos(`Sube mínimo ${MIN_FOTOS} fotos. Llevas ${fotos.length}.`)
      return false
    }
    if (opcion === "sesion" && (!fecha || !hora)) {
      setErrFotos("Elige la fecha y la hora de la sesión.")
      return false
    }
    setErrFotos("")
    return true
  }

  function siguiente() {
    if (paso === 0 && !validarDatos()) return
    if (paso === 1 && !validarFotos()) return
    if (paso === 2) conIdentidad(() => setPaso(3))
    else setPaso((p) => p + 1)
  }

  return (
    <Container className="max-w-[860px]! py-10">
      <nav aria-label="Migas de pan" className="text-muted-foreground">
        <Link href="/cuenta" className="hover:text-foreground">
          Mi cuenta
        </Link>{" "}
        ›{" "}
        <Link href="/cuenta?modo=vender" className="hover:text-foreground">
          Vender
        </Link>{" "}
        › <span className="text-foreground">Publicar inmueble</span>
      </nav>
      <h1 className="mt-3 text-[clamp(26px,3.2vw,36px)]">Publicar mi inmueble</h1>

      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Pasos">
        {pasos.map((p, i) => (
          <li
            key={p}
            aria-current={i === paso ? "step" : undefined}
            className={cn(
              "flex items-center gap-2 border-t-4 pt-3 font-semibold",
              i <= paso ? "border-primary text-foreground" : "border-border text-muted-foreground"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-6 flex-none items-center justify-center rounded-full text-sm",
                i < paso ? "bg-success text-background" : i === paso ? "bg-primary text-primary-foreground" : "bg-border"
              )}
            >
              {i < paso ? <Check className="size-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{p}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 font-semibold">
        Paso {paso + 1} de 4: {pasos[paso]}
      </p>

      {paso === 0 && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Campo label="Tipo de inmueble" error={errores.tipo} id="tipo">
            <Select
              id="tipo"
              value={datos.tipo}
              onChange={(e) => set("tipo", e.target.value)}
              aria-invalid={!!errores.tipo}
            >
              <option value="" disabled>
                Selecciona el tipo
              </option>
              <option>Casa</option>
              <option>Apartamento</option>
              <option>Lote</option>
              <option>Local comercial</option>
              <option>Oficina</option>
            </Select>
          </Campo>
          <Campo label="Ciudad" error={errores.ciudad} id="ciudad">
            <Input id="ciudad" value={datos.ciudad} onChange={(e) => set("ciudad", e.target.value)} aria-invalid={!!errores.ciudad} />
          </Campo>
          <Campo label="Dirección" error={errores.direccion} id="direccion" className="sm:col-span-2">
            <Input id="direccion" value={datos.direccion} onChange={(e) => set("direccion", e.target.value)} aria-invalid={!!errores.direccion} />
          </Campo>
          <Campo label="Precio (COP)" error={errores.precio} id="precio">
            <Input id="precio" inputMode="numeric" value={datos.precio} onChange={(e) => set("precio", e.target.value.replace(/\D/g, ""))} aria-invalid={!!errores.precio} />
          </Campo>
          <Campo label="Área (m²)" error={errores.area} id="area">
            <Input id="area" inputMode="numeric" value={datos.area} onChange={(e) => set("area", e.target.value.replace(/\D/g, ""))} aria-invalid={!!errores.area} />
          </Campo>
          <Campo label="Habitaciones" id="habitaciones">
            <Select id="habitaciones" value={datos.habitaciones} onChange={(e) => set("habitaciones", e.target.value)}>
              <option value="">Sin especificar</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </Select>
          </Campo>
        </div>
      )}

      {paso === 1 && (
        <div className="mt-5 flex flex-col gap-5">
          <p>
            Elige cómo quieres tener las fotos de tu inmueble. Puedes cambiar de
            opción cuando quieras.
          </p>
          <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Fotos">
            {(
              [
                ["subir", "Subir mis fotos", "Si ya tienes fotos de tu inmueble, súbelas desde aquí."],
              ] as const
            ).map(([v, t, d]) => (
              <label
                key={v}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-5 transition-colors",
                  opcion === v ? "border-primary bg-accent" : "border-border hover:border-input"
                )}
              >
                <input
                  type="radio"
                  name="fotos"
                  value={v}
                  checked={opcion === v}
                  onChange={() => {
                    setOpcion(v)
                    setErrFotos("")
                  }}
                  className="sr-only"
                />
                <b className="text-lg">{t}</b>
                <span>{d}</span>
              </label>
            ))}
          </div>

          {opcion === "subir" ? (
            <div className="flex flex-col items-start gap-3 rounded-xl border-2 border-dashed border-input p-7">
              <p className="font-semibold">Elige tus fotos</p>
              <label className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
                Elegir fotos
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const nombres = Array.from(e.target.files ?? []).map((f) => f.name)
                    setFotos((prev) => [...prev, ...nombres])
                    setErrFotos("")
                  }}
                />
              </label>
              <p aria-live="polite">
                {fotos.length} de {MIN_FOTOS} fotos subidas. Mínimo {MIN_FOTOS}. Formatos JPG o PNG.
              </p>
              {fotos.length > 0 && (
                <ul className="text-muted-foreground">
                  {fotos.map((n, i) => (
                    <li key={`${n}-${i}`}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="grid gap-5 rounded-xl border border-border p-7 sm:grid-cols-2">
              <p className="sm:col-span-2">
                <b>Dirección del inmueble:</b> {datos.direccion}, {datos.ciudad}
              </p>
              <Campo label="Fecha" id="fecha">
                <Input id="fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
              </Campo>
              <Campo label="Hora" id="hora">
                <Select id="hora" value={hora} onChange={(e) => setHora(e.target.value)}>
                  <option value="" disabled>
                    Elige un horario
                  </option>
                  {["8:00 a. m.", "10:00 a. m.", "2:00 p. m.", "4:00 p. m."].map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </Select>
              </Campo>
            </div>
          )}
          {errFotos && (
            <p role="alert" className="text-destructive">
              {errFotos}
            </p>
          )}
        </div>
      )}

      {paso === 2 && (
        <dl className="mt-5 grid gap-x-8 gap-y-4 rounded-xl border border-border p-7 sm:grid-cols-2">
          {[
            ["Tipo", datos.tipo],
            ["Ciudad", datos.ciudad],
            ["Dirección", datos.direccion],
            ["Precio", `$ ${Number(datos.precio).toLocaleString("es-CO")}`],
            ["Área", `${datos.area} m²`],
            ["Habitaciones", datos.habitaciones || "Sin especificar"],
            [
              "Fotos",
              opcion === "subir"
                ? `${fotos.length} fotos subidas`
                : `Sesión fotográfica: ${fecha}, ${hora}`,
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {paso === 3 && (
        <div className="mt-5 flex flex-col items-start gap-4 rounded-xl bg-accent p-8">
          <span className="flex size-12 items-center justify-center rounded-full bg-success text-background">
            <Check aria-hidden className="size-6" strokeWidth={3} />
          </span>
          <h2 className="text-2xl">Recibimos tu inmueble</h2>
          <p>
            Lo validamos de forma automática. Si todo está en orden, firmas el
            contrato de corretaje y queda publicado.
          </p>
          <Link href="/cuenta?modo=vender" className={buttonVariants()}>
            Ir a mis publicaciones
          </Link>
        </div>
      )}

      {paso < 3 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          {paso > 0 ? (
            <button type="button" onClick={() => setPaso(paso - 1)} className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
              ← Atrás
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={siguiente} className={cn(buttonVariants({ size: "lg" }), "cursor-pointer")}>
            {paso === 2 ? "Publicar inmueble" : "Guardar y continuar"}
          </button>
        </div>
      )}
    </Container>
  )
}

function Campo({
  label,
  id,
  error,
  className,
  children,
}: {
  label: string
  id: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Field className={className}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </Field>
  )
}
