"use client"

import { useState } from "react"

import { Field, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input, PhoneInput, Select } from "@/components/ui/input"
import { cuentaDeSesion } from "@/lib/identidad"
import { useNombre } from "@/lib/session"

/* Mi perfil de la plataforma (lámina 19). Datos de ejemplo: nada se guarda todavía. */

const avisos = [
  {
    clave: "visitas",
    titulo: "Visitas",
    detalle: "Confirmaciones y recordatorios",
    correo: true,
    whatsapp: true,
  },
  {
    clave: "ofertas",
    titulo: "Ofertas y negociación",
    detalle: "Cuando recibes o respondes una oferta",
    correo: true,
    whatsapp: true,
  },
  {
    clave: "credito",
    titulo: "Crédito y seguro",
    detalle: "Estado de tu solicitud y tu póliza",
    correo: true,
    whatsapp: false,
  },
  {
    clave: "novedades",
    titulo: "Novedades de Serrano",
    detalle: "Proyectos e inmuebles nuevos",
    correo: false,
    whatsapp: false,
  },
] as const

function Cabecera({
  id,
  titulo,
  detalle,
}: {
  id: string
  titulo: string
  detalle?: string
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <h3 id={id} className="font-heading text-[22px] leading-tight font-semibold">
        {titulo}
      </h3>
      {detalle && <span className="text-muted-foreground">{detalle}</span>}
    </div>
  )
}

export function ProfileView() {
  const sesion = useNombre()
  const nombreSesion = sesion
    ? sesion.charAt(0).toUpperCase() + sesion.slice(1)
    : "Camila Rodríguez"
  const [cuenta] = useState(cuentaDeSesion)
  const [nombre, setNombre] = useState<string | null>(null)
  const nombreActual = nombre ?? nombreSesion
  const iniciales = nombreActual
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

  const [guardado, setGuardado] = useState(false)
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => {
    const o: Record<string, boolean> = {}
    for (const a of avisos) {
      o[a.clave + ".correo"] = a.correo
      o[a.clave + ".whatsapp"] = a.whatsapp
    }
    return o
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        title="Mi perfil"
        subtitle="Aquí manejas tus datos y la seguridad de tu cuenta."
      />

      <Card className="gap-4 p-6" aria-labelledby="pf-datos">
        <Cabecera
          id="pf-datos"
          titulo="Datos personales"
          detalle="Los usamos para tus visitas, ofertas, crédito y seguro."
        />
        <div className="flex flex-wrap items-center gap-5">
          <span
            aria-hidden
            className="flex size-20 flex-none items-center justify-center rounded-full bg-primary text-[28px] font-bold text-primary-foreground"
          >
            {iniciales}
          </span>
          <div className="flex flex-col gap-0.5">
            <b>{nombreActual}</b>
            <span className="text-muted-foreground">
              Cuenta creada el 12 de mayo de 2026
            </span>
          </div>
        </div>
        <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))]">
          <Field label="Nombre completo" hint="Como aparece en tu documento.">
            {(id) => (
              <Input
                id={id}
                type="text"
                value={nombreActual}
                onChange={(e) => setNombre(e.target.value)}
              />
            )}
          </Field>
          <Field
            label={cuenta?.empresa ? "NIT" : "Documento de identidad"}
            hint="Lo piden para firmar y para tu crédito."
          >
            {(id) => (
              <div
                className={
                  cuenta?.empresa ? undefined : "grid grid-cols-[150px_1fr] gap-3"
                }
              >
                {!cuenta?.empresa && (
                  <Select aria-label="Tipo de documento" defaultValue="C. C.">
                    <option>C. C.</option>
                    <option>C. E.</option>
                    <option>Pasaporte</option>
                  </Select>
                )}
                <Input id={id} type="text" defaultValue={cuenta?.documento || "1.098.765.432"} />
              </div>
            )}
          </Field>
          <Field label="Correo electrónico">
            {(id) => (
              <>
                <Input
                  id={id}
                  type="email"
                  defaultValue={cuenta?.correo || "camila.rodriguez@correo.com"}
                />
                <span className="text-[14px] text-muted-foreground">
                  <Badge variant="success">Verificado</Badge> Si lo cambias, te
                  enviamos un código para confirmarlo.
                </span>
              </>
            )}
          </Field>
          <Field label="Celular">
            {(id) => (
              <>
                <PhoneInput id={id} defaultValue={cuenta?.celular || "300 123 4567"} />
                <span className="text-[14px] text-muted-foreground">
                  <Badge variant="success">Verificado</Badge> Para avisarte de
                  visitas y ofertas.
                </span>
              </>
            )}
          </Field>
          <Field label="Ciudad">
            {(id) => (
              <Select id={id} defaultValue="Bucaramanga, Santander">
                <option>Bucaramanga, Santander</option>
                <option>Floridablanca, Santander</option>
                <option>Girón, Santander</option>
                <option>Piedecuesta, Santander</option>
              </Select>
            )}
          </Field>
          <Field label="Idioma">
            {(id) => (
              <Select id={id} defaultValue="Español">
                <option>Español</option>
                <option>English</option>
              </Select>
            )}
          </Field>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-muted-foreground" aria-live="polite">
            {guardado
              ? "Cambios guardados."
              : "Revisa que todo esté bien antes de guardar."}
          </span>
          <Button
            type="button"
            className="max-lg:w-full"
            onClick={() => setGuardado(true)}
          >
            Guardar cambios
          </Button>
        </div>
      </Card>

      <Card className="gap-4 p-6" aria-labelledby="pf-seg">
        <Cabecera id="pf-seg" titulo="Contraseña y seguridad" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <b>Contraseña</b>
            <br />
            <span className="text-muted-foreground">Se cambió hace 3 meses.</span>
          </div>
          <Button type="button" variant="outline" className="max-lg:w-full">
            Cambiar contraseña
          </Button>
        </div>
        <hr className="m-0 border-0 border-t border-border" />
        <b>Sesiones abiertas</b>
        <ul className="m-0 flex list-none flex-col p-0">
          <li className="flex items-center justify-between gap-3 py-3">
            <div>
              <b>Chrome en Windows</b> <Badge variant="brand">Este equipo</Badge>
              <br />
              <span className="text-muted-foreground">
                Bucaramanga · activa ahora
              </span>
            </div>
          </li>
          <li className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3">
            <div>
              <b>Safari en iPhone</b>
              <br />
              <span className="text-muted-foreground">
                Bucaramanga · hace 2 días
              </span>
            </div>
            <Button type="button" variant="outline">
              Cerrar sesión
            </Button>
          </li>
        </ul>
        <div>
          <Button type="button" variant="outline">
            Cerrar las demás sesiones
          </Button>
        </div>
      </Card>

      <Card className="gap-4 p-6" aria-labelledby="pf-av">
        <Cabecera
          id="pf-av"
          titulo="Cómo quieres que te avisemos"
          detalle="Elige por dónde recibes cada aviso."
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="p-2 text-left text-[15px] font-semibold text-muted-foreground"
                >
                  Aviso
                </th>
                <th
                  scope="col"
                  className="w-[120px] p-2 text-center text-[15px] font-semibold text-muted-foreground"
                >
                  Correo
                </th>
                <th
                  scope="col"
                  className="w-[120px] p-2 text-center text-[15px] font-semibold text-muted-foreground"
                >
                  WhatsApp
                </th>
              </tr>
            </thead>
            <tbody>
              {avisos.map((a) => (
                <tr key={a.clave} className="border-t border-border">
                  <th scope="row" className="px-2 py-3.5 text-left font-semibold">
                    {a.titulo}
                    <small className="block text-[14px] font-normal text-muted-foreground">
                      {a.detalle}
                    </small>
                  </th>
                  {(["correo", "whatsapp"] as const).map((canal) => (
                    <td key={canal} className="px-2 py-3.5 text-center">
                      <Checkbox
                        aria-label={`${a.titulo} por ${canal === "correo" ? "correo" : "WhatsApp"}`}
                        checked={prefs[a.clave + "." + canal]}
                        onCheckedChange={(v) =>
                          setPrefs((p) => ({ ...p, [a.clave + "." + canal]: v }))
                        }
                        className="mx-auto"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-muted-foreground">
            Los avisos de seguridad siempre te llegan por correo.
          </span>
          <Button type="button" variant="outline" className="max-lg:w-full">
            Guardar preferencias
          </Button>
        </div>
      </Card>

      <Card className="gap-4 border-[#E3B1AC] p-6" aria-labelledby="pf-del">
        <h3
          id="pf-del"
          className="font-heading text-[22px] leading-tight font-semibold"
        >
          Eliminar mi cuenta
        </h3>
        <p className="m-0 text-muted-foreground">
          Se borran tus datos y se cancelan tus procesos abiertos. Antes de
          eliminarla, termina o cancela tus compras y ventas en curso.
        </p>
        <div>
          <Button type="button" variant="destructive">
            Eliminar mi cuenta
          </Button>
        </div>
      </Card>
    </div>
  )
}
