"use client"

import { useState } from "react"

import { Campo } from "@/components/platform/campos"
import { g3 } from "@/components/platform/formulario"
import { PageHead } from "@/components/platform/parts"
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
    <div className="flex flex-col gap-1">
      <h2 id={id} className="text-2xl leading-tight">
        {titulo}
      </h2>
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
    <div className="flex flex-col gap-5">
      <PageHead
        title="Mi perfil"
        subtitle="Aquí manejas tus datos y la seguridad de tu cuenta."
      />

      <Card className="gap-5 p-5 sm:p-6" aria-labelledby="pf-datos">
        <Cabecera
          id="pf-datos"
          titulo="Datos personales"
          detalle="Los usamos para tus visitas, ofertas, crédito y seguro."
        />
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden
            className="flex size-12 flex-none items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground"
          >
            {iniciales}
          </span>
          <div className="flex flex-col">
            <b>{nombreActual}</b>
            <span className="text-sm text-muted-foreground">
              Cuenta creada el 12 de mayo de 2026
            </span>
          </div>
        </div>
        <div className={g3}>
          <Campo
            id="pf-nombre"
            label="Nombre completo"
            ayuda="Como aparece en tu documento."
          >
            <Input
              id="pf-nombre"
              type="text"
              value={nombreActual}
              onChange={(e) => setNombre(e.target.value)}
            />
          </Campo>
          <Campo
            id="pf-doc"
            label={cuenta?.empresa ? "NIT" : "Documento de identidad"}
            ayuda="Lo piden para firmar y para tu crédito."
          >
            <div
              className={
                cuenta?.empresa ? undefined : "grid grid-cols-[104px_1fr] gap-2"
              }
            >
              {!cuenta?.empresa && (
                <Select aria-label="Tipo de documento" defaultValue="C. C.">
                  <option>C. C.</option>
                  <option>C. E.</option>
                  <option>Pasaporte</option>
                </Select>
              )}
              <Input
                id="pf-doc"
                type="text"
                defaultValue={cuenta?.documento || "1.098.765.432"}
              />
            </div>
          </Campo>
          <Campo
            id="pf-correo"
            label="Correo electrónico"
            ayuda={
              <>
                <Badge variant="success">Verificado</Badge> Si lo cambias, te
                enviamos un código para confirmarlo.
              </>
            }
          >
            <Input
              id="pf-correo"
              type="email"
              defaultValue={cuenta?.correo || "camila.rodriguez@correo.com"}
            />
          </Campo>
          <Campo
            id="pf-celular"
            label="Celular"
            ayuda={
              <>
                <Badge variant="success">Verificado</Badge> Para avisarte de
                visitas y ofertas.
              </>
            }
          >
            <PhoneInput
              id="pf-celular"
              defaultValue={cuenta?.celular || "300 123 4567"}
            />
          </Campo>
          <Campo id="pf-ciudad" label="Ciudad">
            <Select id="pf-ciudad" defaultValue="Bucaramanga, Santander">
              <option>Bucaramanga, Santander</option>
              <option>Floridablanca, Santander</option>
              <option>Girón, Santander</option>
              <option>Piedecuesta, Santander</option>
            </Select>
          </Campo>
          <Campo id="pf-idioma" label="Idioma">
            <Select id="pf-idioma" defaultValue="Español">
              <option>Español</option>
              <option>English</option>
            </Select>
          </Campo>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <span className="text-sm text-muted-foreground" aria-live="polite">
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

      <Card className="gap-5 p-5 sm:p-6" aria-labelledby="pf-seg">
        <Cabecera id="pf-seg" titulo="Contraseña y seguridad" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <b>Contraseña</b>
            <br />
            <span className="text-muted-foreground">
              Se cambió hace 3 meses.
            </span>
          </div>
          <Button type="button" variant="outline" className="max-lg:w-full">
            Cambiar contraseña
          </Button>
        </div>
        <h3 className="border-t border-border pt-5 text-lg font-semibold">
          Sesiones abiertas
        </h3>
        <ul className="-mt-2 flex list-none flex-col p-0">
          <li className="flex items-center justify-between gap-3 py-2.5">
            <div>
              <b>Chrome en Windows</b>{" "}
              <Badge variant="brand">Este equipo</Badge>
              <br />
              <span className="text-sm text-muted-foreground">
                Bucaramanga · activa ahora
              </span>
            </div>
          </li>
          <li className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-2.5">
            <div>
              <b>Safari en iPhone</b>
              <br />
              <span className="text-sm text-muted-foreground">
                Bucaramanga · hace 2 días
              </span>
            </div>
            <Button type="button" variant="outline" size="sm">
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

      <Card className="gap-5 p-5 sm:p-6" aria-labelledby="pf-av">
        <Cabecera
          id="pf-av"
          titulo="Cómo quieres que te avisemos"
          detalle="Elige por dónde recibes cada aviso."
        />
        <div className="overflow-x-auto">
          <table data-recorrido="avisos" className="w-full border-collapse">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="p-2 text-left text-sm font-medium text-muted-foreground"
                >
                  Aviso
                </th>
                <th
                  scope="col"
                  className="w-[120px] p-2 text-center text-sm font-medium text-muted-foreground"
                >
                  Correo
                </th>
                <th
                  scope="col"
                  className="w-[120px] p-2 text-center text-sm font-medium text-muted-foreground"
                >
                  WhatsApp
                </th>
              </tr>
            </thead>
            <tbody>
              {avisos.map((a) => (
                <tr key={a.clave} className="border-t border-border">
                  <th scope="row" className="px-2 py-2.5 text-left font-medium">
                    {a.titulo}
                    <small className="block text-sm font-normal text-muted-foreground">
                      {a.detalle}
                    </small>
                  </th>
                  {(["correo", "whatsapp"] as const).map((canal) => (
                    <td key={canal} className="px-2 py-2.5 text-center">
                      <Checkbox
                        aria-label={`${a.titulo} por ${canal === "correo" ? "correo" : "WhatsApp"}`}
                        checked={prefs[a.clave + "." + canal]}
                        onCheckedChange={(v) =>
                          setPrefs((p) => ({
                            ...p,
                            [a.clave + "." + canal]: v,
                          }))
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <span className="text-sm text-muted-foreground">
            Los avisos de seguridad siempre te llegan por correo.
          </span>
          <Button type="button" variant="outline" className="max-lg:w-full">
            Guardar preferencias
          </Button>
        </div>
      </Card>

      <Card
        className="gap-3 border-[#E3B1AC] p-5 sm:p-6"
        aria-labelledby="pf-del"
      >
        <h2 id="pf-del" className="text-2xl leading-tight">
          Eliminar mi cuenta
        </h2>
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
