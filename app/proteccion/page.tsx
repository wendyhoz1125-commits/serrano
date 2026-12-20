import type { Metadata } from "next"

import {
  CheckList,
  Container,
  SectionHead,
} from "@/components/site/blocks"
import { CotizadorSeguro } from "@/components/site/cotizador-seguro"
import Link from "@/components/site/link"
import { ServicePage } from "@/components/site/service-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Seguros",
  description:
    "Elige, contrata y descarga el seguro de tu inmueble desde tu cuenta.",
}

const datos: [string, string, string[]][] = [
  [
    "Tus datos",
    "Quién toma el seguro.",
    ["Nombre completo y documento", "Fecha de nacimiento", "Correo y celular", "Actividad económica"],
  ],
  [
    "Tu inmueble",
    "Qué vas a asegurar.",
    [
      "Tipo de vivienda y dirección",
      "Ciudad y estrato",
      "Área aproximada y año de construcción",
      "Número de pisos o piso del apartamento",
    ],
  ],
  [
    "Valor y protección",
    "Cuánto y qué cubrir.",
    [
      "Valor comercial o de reconstrucción",
      "Si tiene crédito hipotecario",
      "Valor de muebles y electrodomésticos, si los aseguras",
      "Objetos de valor, si los quieres incluir",
    ],
  ],
]

function DatosParaCotizar() {
  return (
    <Container className="mt-20">
      <SectionHead
        eyebrow="Antes de cotizar"
        title="Qué te pueden pedir para cotizar"
        text="Ten estos datos a la mano. Lo que se pide puede variar según el seguro y la aseguradora."
      />
      <div className="grid gap-6 md:grid-cols-3">
        {datos.map(([titulo, sub, lista]) => (
          <article
            key={titulo}
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-7"
          >
            <div>
              <h3 className="text-2xl">{titulo}</h3>
              <p className="text-muted-foreground">{sub}</p>
            </div>
            <CheckList items={lista} />
          </article>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <Link
          href="/acceso"
          hrefPlataforma="/plataforma/proteccion/cotizar"
          className={buttonVariants()}
        >
          Cotizar mi seguro
        </Link>
      </div>
    </Container>
  )
}

export default function Page() {
  return (
    <ServicePage
      eyebrow="Seguros para tu inmueble"
      title="Protege tu hogar, 100 % desde tu cuenta."
      text="Elige, contrata y descarga tu póliza en un solo lugar. Solo necesitas crear tu cuenta."
      primary="Crear mi cuenta"
      image={{ src: "/fotos/proteccion.jpg", position: "60% 35%" }}
      optionsHead={[
        "Opciones de seguro",
        "Elige la protección que necesitas",
        "Te explicamos cada seguro en palabras sencillas para que elijas con tranquilidad.",
      ]}
      options={[
        {
          tag: "Más completo",
          title: "Seguro de hogar",
          text: "Cuida tu casa o apartamento y lo que hay dentro frente a imprevistos.",
          points: ["Incendio, inundación y robo", "Daños a muebles y electrodomésticos"],
          cta: "Contratar este seguro",
          hrefPlataforma: "/plataforma/proteccion/cotizar?seguro=hogar",
        },
        {
          tag: "Para tu crédito",
          title: "Seguro de vida deudor",
          text: "Si tienes un crédito de vivienda, protege a tu familia de la deuda ante lo inesperado.",
          points: ["Respalda tu crédito hipotecario", "Tu familia no hereda la deuda"],
          cta: "Contratar este seguro",
          hrefPlataforma: "/plataforma/proteccion/cotizar?seguro=vida",
        },
        {
          tag: "Estructura",
          title: "Incendio y terremoto",
          text: "Protege la construcción de tu inmueble. Suele pedirse al financiar con un crédito.",
          points: ["Cubre daños a la estructura", "Se contrata junto a tu crédito"],
          cta: "Contratar este seguro",
          hrefPlataforma: "/plataforma/proteccion/cotizar?seguro=incendio",
        },
      ]}
      stepsHead={["Cómo funciona", "Tu seguro, también por tu cuenta"]}
      steps={[
        ["Elige tu seguro", "Mira las coberturas de cada seguro, sin salir de tu cuenta."],
        ["Contrata en línea", "Confirma tus datos y paga cuando tú quieras."],
        ["Descarga tu póliza", "Tu póliza y tus pagos quedan guardados en tu cuenta."],
      ]}
      listHead={["Qué suele cubrir", "Tranquilidad para ti y para tu inmueble"]}
      listText="Las coberturas pueden variar según la aseguradora. El detalle exacto lo ves en tu cuenta antes de contratar."
      list={[
        "Incendio, explosión y terremoto",
        "Inundación y daños por agua",
        "Robo y hurto",
        "Responsabilidad civil frente a terceros",
      ]}
      listCta="Ver coberturas en mi cuenta"
      listImage={{
        src: "/fotos/familia-seguros.jpg",
        alt: "Familia sonriendo bajo un techo de cartón entre cajas de mudanza",
        position: "60% 40%",
      }}
      cierre={[
        "Contrata tu seguro hoy, desde tu cuenta.",
        "Elige tu seguro, contrata en línea y descarga tu póliza cuando quieras.",
      ]}
      nota="Los precios y coberturas los define cada aseguradora."
      trasOpciones={
        <>
          <CotizadorSeguro />
          <DatosParaCotizar />
        </>
      }
      faq={[
        ["¿Cuándo empieza a cubrirme el seguro?", "Al contratar y pagar, la aseguradora te confirma la fecha de inicio de la póliza en tu cuenta."],
        ["¿Necesito seguro si compro con un crédito?", "Normalmente la entidad financiera pide seguros asociados al crédito. Tu cuenta te muestra cuáles aplican a tu caso."],
        ["¿Puedo asegurar un inmueble usado?", "Sí. Hay seguros para inmuebles nuevos, usados y de proyectos de constructoras."],
        ["¿Dónde veo mi póliza?", "En tu cuenta: puedes descargarla y revisar tus pagos cuando quieras."],
      ]}
    />
  )
}
