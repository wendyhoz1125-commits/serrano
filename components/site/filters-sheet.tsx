"use client"

import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, Input, Label, Select } from "@/components/ui/input"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { useState } from "react"

type Kind = "inmuebles" | "proyectos"

function Pills({ options }: { options: string[] }) {
  const [on, setOn] = useState(0)
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo">
      {options.map((o, i) => (
        <Button
          key={o}
          size="sm"
          variant={i === on ? "default" : "outline"}
          aria-pressed={i === on}
          onClick={() => setOn(i)}
        >
          {o}
        </Button>
      ))}
    </div>
  )
}

function Range({
  label,
  min,
  max,
  step,
  initial,
  format,
}: {
  label: string
  min: number
  max: number
  step: number
  initial: [number, number]
  format: (n: number) => string
}) {
  const [v, setV] = useState<number[]>(initial)
  return (
    <div>
      <Label>
        {label}: {format(v[0])} – {format(v[1])}
      </Label>
      <Slider
        min={min}
        max={max}
        step={step}
        value={v}
        onValueChange={(next) => setV(next as number[])}
        aria-label={label}
      />
    </div>
  )
}

function Check({ label, initial }: { label: string; initial?: boolean }) {
  const [on, setOn] = useState(!!initial)
  return (
    <label className="flex cursor-pointer items-center gap-3.5 whitespace-nowrap">
      <Checkbox checked={on} onCheckedChange={setOn} />
      <span>{label}</span>
    </label>
  )
}

export function FiltersSheet({
  kind,
  count = 2,
  total,
}: {
  kind: Kind
  count?: number
  total: number
}) {
  const proyectos = kind === "proyectos"
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            className="max-sm:w-auto max-sm:gap-1.5 max-sm:px-2.5 max-sm:text-sm"
            aria-haspopup="dialog"
            aria-label={`Abrir filtros, ${count} activos`}
          />
        }
      >
        <SlidersHorizontal aria-hidden className="max-sm:size-4" />
        Filtros
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs leading-none font-semibold text-primary-foreground">
          {count}
        </span>
      </SheetTrigger>
      <SheetContent title="Filtros">
        <SheetBody>
          {proyectos ? (
            <Pills options={["Todas", "Sobre planos", "En construcción", "Entrega inmediata"]} />
          ) : (
            <Pills options={["Todos", "Nuevos", "Usados"]} />
          )}
          <Field>
            <Label htmlFor="f-clave">Palabra clave</Label>
            <Input
              id="f-clave"
              placeholder={proyectos ? "Ej. Reserva o Piedecuesta" : "Ej. casa con jardín"}
            />
          </Field>
          <Field>
            <Label htmlFor="f-ubicacion">Ubicación</Label>
            <Input
              id="f-ubicacion"
              placeholder={proyectos ? "Ej. Bucaramanga" : "Ej. Floridablanca"}
            />
          </Field>
          {proyectos ? (
            <>
              <Field>
                <Label htmlFor="f-constructora">Constructora</Label>
                <Select id="f-constructora" defaultValue="">
                  <option value="">Todas</option>
                  <option>Constructora Prisma</option>
                  <option>Constructora Altura</option>
                  <option>Constructora Roble</option>
                </Select>
              </Field>
              <Field>
                <Label htmlFor="f-hab">Habitaciones</Label>
                <Select id="f-hab" defaultValue="">
                  <option value="">Cualquiera</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3 o más</option>
                </Select>
              </Field>
              <Field>
                <Label htmlFor="f-entrega">Año de entrega</Label>
                <Select id="f-entrega" defaultValue="">
                  <option value="">Cualquiera</option>
                  <option>2026</option>
                  <option>2027</option>
                  <option>2028</option>
                </Select>
              </Field>
            </>
          ) : (
            <>
              <Field>
                <Label htmlFor="f-tipo">Tipo de inmueble</Label>
                <Select id="f-tipo" defaultValue="">
                  <option value="">Cualquiera</option>
                  <option>Casa</option>
                  <option>Apartamento</option>
                  <option>Lote</option>
                  <option>Local comercial</option>
                  <option>Oficina</option>
                </Select>
              </Field>
              <Field>
                <Label htmlFor="f-hab">Habitaciones</Label>
                <Select id="f-hab" defaultValue="">
                  <option value="">Cualquiera</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4 o más</option>
                </Select>
              </Field>
              <Field>
                <Label htmlFor="f-banos">Baños</Label>
                <Select id="f-banos" defaultValue="">
                  <option value="">Cualquiera</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3 o más</option>
                </Select>
              </Field>
            </>
          )}
          <Range
            label="Precio"
            min={100}
            max={1500}
            step={10}
            initial={proyectos ? [200, 600] : [100, 1500]}
            format={(n) => `$ ${n} M`}
          />
          <Range
            label="Área"
            min={20}
            max={500}
            step={5}
            initial={proyectos ? [40, 120] : [20, 500]}
            format={(n) => `${n} m²`}
          />
          <div className="flex flex-col gap-3">
            <h3 className="text-[19px]">
              {proyectos ? "Zonas comunes" : "Características"}
            </h3>
            {proyectos ? (
              <>
                <Check label="Piscina" initial />
                <Check label="Gimnasio" initial />
                <Check label="Salón social" />
                <Check label="Zona BBQ" />
              </>
            ) : (
              <>
                <Check label="Parqueadero" initial />
                <Check label="Ascensor" initial />
                <Check label="Balcón" />
                <Check label="Zona social" />
              </>
            )}
          </div>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost" className="max-sm:w-auto" />}>Limpiar filtros</SheetClose>
          <SheetClose render={<Button className="flex-1 max-sm:w-auto" />}>
            Ver {total} {proyectos ? "proyectos" : "inmuebles"}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
