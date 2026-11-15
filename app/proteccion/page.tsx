import type { Metadata } from "next"

import { ServicePage } from "@/components/site/service-page"

export const metadata: Metadata = {
  title: "Protección",
  description:
    "Elige, contrata y descarga el seguro de tu inmueble desde tu cuenta.",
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
      faq={[
        ["¿Cuándo empieza a cubrirme el seguro?", "Al contratar y pagar, la aseguradora te confirma la fecha de inicio de la póliza en tu cuenta."],
        ["¿Necesito seguro si compro con un crédito?", "Normalmente la entidad financiera pide seguros asociados al crédito. Tu cuenta te muestra cuáles aplican a tu caso."],
        ["¿Puedo asegurar un inmueble usado?", "Sí. Hay seguros para inmuebles nuevos, usados y de proyectos de constructoras."],
        ["¿Dónde veo mi póliza?", "En tu cuenta: puedes descargarla y revisar tus pagos cuando quieras."],
      ]}
    />
  )
}
