import type { Metadata } from "next"

import { CotizadorCredito } from "@/components/site/cotizador-credito"
import { ServicePage } from "@/components/site/service-page"

export const metadata: Metadata = {
  title: "Créditos",
  description:
    "Solicita tu crédito de vivienda 100 % en línea: hipotecario, leasing habitacional o libre inversión.",
}

export default function Page() {
  return (
    <ServicePage
      eyebrow="Solicitud 100 % en línea"
      title="Tu crédito, 100 % desde tu cuenta."
      text="Solicita y sube tus documentos en un solo lugar. Solo necesitas crear tu cuenta."
      primary="Crear cuenta y solicitar"
      image={{ src: "/fotos/financiacion.jpg", position: "center 30%" }}
      optionsHead={[
        "Opciones de crédito",
        "Hay un camino para cada comprador",
        "Te explicamos cada opción en palabras sencillas para que elijas con tranquilidad.",
      ]}
      options={[
        {
          tag: "Más común",
          title: "Crédito hipotecario",
          text: "Para comprar vivienda nueva o usada. El mismo inmueble queda como garantía del crédito.",
          points: [
            "Cuotas fijas en pesos o en UVR",
            "Plazos largos para pagar con calma",
          ],
          cta: "Simular este crédito",
          href: "/financiacion#cotizador",
        },
        {
          tag: "Alternativa",
          title: "Leasing habitacional",
          text: "Pagas un canon mensual y, al terminar el contrato, puedes quedarte con el inmueble.",
          points: ["Opción de compra al final", "Para vivienda nueva o usada"],
          cta: "Simular este crédito",
          href: "/financiacion#cotizador",
        },
        {
          tag: "Flexible",
          title: "Crédito de libre inversión",
          text: "Para usar el dinero en lo que necesites, como remodelar tu inmueble o cubrir otros gastos, sin justificar el destino.",
          points: [
            "Tú decides en qué usar el dinero",
            "Solicitud sencilla desde tu cuenta",
          ],
          cta: "Simular este crédito",
          href: "/financiacion#cotizador",
        },
      ]}
      stepsHead={["Cómo te ayudamos", "Tu crédito, también por tu cuenta"]}
      steps={[
        [
          "Simula tu crédito",
          "Mira cuánto pagarías y pasa a la solicitud con esos mismos datos.",
        ],
        [
          "Solicita con tus documentos",
          "Los subes al solicitar y se revisan solos. Si falta algo, queda guardada.",
        ],
        [
          "Elige entre varias entidades",
          "Tu asesor te trae las opciones y tú eliges desde tu cuenta.",
        ],
      ]}
      listHead={["Ten a la mano", "Documentos que subes al solicitar"]}
      listText="El certificado cambia si eres pensionado o independiente. La lista exacta te aparece en la solicitud."
      list={[
        "Cédula de ciudadanía",
        "Certificado laboral o de ingresos",
        "Extractos bancarios recientes",
        "Declaración de renta, si la presentas",
      ]}
      listCta="Subir mis documentos"
      listImage={{
        src: "/fotos/muestra-2.jpg",
        alt: "Casa de líneas modernas",
      }}
      cierre={[
        "Empieza tu solicitud hoy, desde tu cuenta.",
        "Sube tus documentos y sigue el estado de tu crédito, todo por tu cuenta.",
      ]}
      nota="Las tasas, montos y condiciones los define cada entidad financiera."
      trasLista={<CotizadorCredito />}
      faq={[
        [
          "¿Cuánto me prestan para comprar?",
          "Depende de tus ingresos, tus deudas y el valor del inmueble. La entidad financiera define el monto final.",
        ],
        [
          "¿Necesito cuota inicial?",
          "Normalmente sí: se aporta un porcentaje del valor del inmueble. Tu cuenta te muestra el que aplica a tu caso.",
        ],
        [
          "¿Cuánto tarda la aprobación?",
          "Cada entidad tiene sus tiempos. Con tus documentos completos desde el inicio, el proceso es más ágil.",
        ],
        [
          "¿Puedo pedir el crédito si compro un inmueble usado?",
          "Sí. Hay opciones para inmuebles nuevos, usados y de proyectos de constructoras.",
        ],
      ]}
    />
  )
}
