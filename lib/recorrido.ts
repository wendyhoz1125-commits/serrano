/* Recorrido guiado de la plataforma: el general (qué hay en cada sección), el de cada pantalla (para qué
   sirve cada acción) y a quién ya se le mostró en este navegador. Si cambia el nombre de un botón o de una
   tarjeta que se explica aquí, se cambia también en `donde`. */

import { MAX_CONTRAOFERTAS } from "@/lib/negociacion"
import type { TipoCliente } from "@/lib/session"

/** Cuentas que ya vieron o saltaron la bienvenida. */
const CLAVE = "serrano:recorrido"

/** Pantallas que cada cuenta ya vio explicadas: `{ cuenta: [id] }`. */
const CLAVE_PANTALLAS = "serrano:recorrido-pantallas"

export type Paso = {
  /**
   * Lo que se resalta. En el recorrido general, opciones del menú. En una pantalla, el texto con que
   * empieza un botón o un campo; con prefijo: `C:` tarjeta o sección por su título y `#` un
   * `data-recorrido`. Si son varios, se resaltan juntos los que estén.
   */
  donde: string[]
  /** El paso solo se muestra si esto también está en la pantalla. */
  si?: string
  titulo: string
  texto: string
}

export type PasoGeneral = Paso & { href: string }

export type Pantalla = {
  id: string
  nombre: string
  /** `*` vale por cualquier tramo de la dirección. */
  rutas: string[]
  pasos: Paso[]
}

export function pasosRecorrido(tipo: TipoCliente): PasoGeneral[] {
  return [
    {
      donde: ["Comprar"],
      href: "/plataforma/proyectos",
      titulo: "Comprar",
      texto:
        "Busca usados y proyectos. Filtra, guarda tus favoritos, pide una visita y haz tu oferta.",
    },
    {
      donde: ["Mis ofertas"],
      href: "/plataforma/mis-ofertas",
      titulo: "Mis ofertas",
      texto:
        "Sigue cada oferta que haces: si la aceptaron, si hay contraoferta y qué paso sigue.",
    },
    {
      donde: ["Vender"],
      href: "/plataforma/vender",
      titulo: "Vender",
      texto:
        tipo === "constructora"
          ? "Publica tus inmuebles y proyectos con sus fotos y documentos. Después revisa aquí sus ofertas, visitas y estadísticas."
          : "Publica tu inmueble con sus fotos y documentos. Después revisa aquí sus ofertas, visitas y estadísticas.",
    },
    {
      donde: ["Agenda"],
      href: "/plataforma/agenda",
      titulo: "Agenda",
      texto:
        "Todas tus visitas en un calendario: las que pediste y las que te pidieron. Confírmalas o propón otra hora.",
    },
    {
      donde: ["Créditos"],
      href: "/plataforma/creditos",
      titulo: "Créditos",
      texto:
        "Simula tu cuota, pide tu crédito y mira en qué va cada solicitud.",
    },
    {
      donde: ["Seguros"],
      href: "/plataforma/proteccion",
      titulo: "Seguros",
      texto: "Cotiza un seguro, compara las opciones y consulta tus pólizas.",
    },
    {
      donde: ["Notificaciones", "Mi perfil"],
      href: "/plataforma/perfil",
      titulo: "Notificaciones y perfil",
      texto:
        "Te avisamos cuando algo cambia o necesita tu respuesta. En Mi perfil actualizas tus datos.",
    },
    {
      donde: ["ayuda"],
      href: "/plataforma",
      titulo: "¿Quieres verlo otra vez?",
      texto:
        "Pulsa Ayuda, aquí arriba. «Ver el recorrido» repite este, y «Cómo usar esta pantalla» te explica la sección donde estés.",
    },
  ]
}

/** Pantallas sin formularios a medias: solo desde ellas el recorrido va abriendo cada sección. */
export const seccionesRecorrido = [
  "/plataforma",
  "/plataforma/proyectos",
  "/plataforma/ventas",
  "/plataforma/mis-ofertas",
  "/plataforma/vender",
  "/plataforma/agenda",
  "/plataforma/creditos",
  "/plataforma/proteccion",
  "/plataforma/notificaciones",
  "/plataforma/ayuda",
]

/** Lo que se explica en cada pantalla. */
const PANTALLAS: Pantalla[] = [
  {
    id: "inicio",
    nombre: "Inicio",
    rutas: ["/plataforma"],
    pasos: [
      {
        donde: ["C:Requiere tu atención"],
        titulo: "Lo que espera por ti",
        texto:
          "Una oferta, una visita o un ajuste por responder. El botón te lleva directo.",
      },
      {
        donde: ["C:Venta: "],
        titulo: "Cómo va tu venta",
        texto:
          "Mira las vistas, las visitas y las ofertas, y cuál es el siguiente paso.",
      },
      {
        donde: ["C:¿Cuánto recibirías?"],
        titulo: "¿Cuánto recibirías?",
        texto: "Calcula cuánto te queda después de la comisión y los gastos.",
      },
      {
        donde: ["#conversaciones"],
        si: "C:¿Cuánto recibirías?",
        titulo: "Escríbele a tu asesor",
        texto:
          "Tus chats con Serrano están siempre aquí, en cualquier pantalla.",
      },
    ],
  },
  {
    id: "proyectos",
    nombre: "Proyectos",
    rutas: ["/plataforma/proyectos"],
    pasos: [
      {
        donde: ["#filtros"],
        titulo: "Busca y filtra",
        texto:
          "Cambia entre proyectos y usados, y filtra por zona, precio, área y más.",
      },
      {
        donde: ["Añadir "],
        titulo: "Guarda tus favoritos",
        texto: "Pulsa el corazón para guardar los que te gustan.",
      },
      {
        donde: ["Ver proyecto"],
        titulo: "Mira el detalle",
        texto:
          "Abre el proyecto para ver sus tipologías, agendar una visita o comprar.",
      },
    ],
  },
  {
    id: "usados",
    nombre: "Usados",
    rutas: ["/plataforma/ventas"],
    pasos: [
      {
        donde: ["#filtros"],
        titulo: "Busca y filtra",
        texto:
          "Cambia entre proyectos y usados, y filtra por zona, tipo, precio y más.",
      },
      {
        donde: ["Añadir "],
        titulo: "Guarda tus favoritos",
        texto: "Pulsa el corazón para guardar los que te gustan.",
      },
      {
        donde: ["Ver inmueble"],
        titulo: "Mira el detalle",
        texto:
          "Abre el usado para ver sus fotos, pedir una visita o hacer una oferta.",
      },
    ],
  },
  {
    id: "proyecto-ficha",
    nombre: "Un proyecto",
    rutas: ["/plataforma/proyectos/*"],
    pasos: [
      {
        donde: ["C:Agenda tu visita"],
        titulo: "Agenda tu visita",
        texto:
          "Elige la tipología, el día y la hora para conocer la sala de ventas.",
      },
      {
        donde: ["Comprar en este proyecto"],
        titulo: "Compra tu unidad",
        texto: "Elige la unidad que quieres y haz tu oferta.",
      },
      {
        donde: ["#plan-pagos"],
        titulo: "Simula tu plan de pagos",
        texto:
          "Mira cuánto pagarías de cuota inicial y cuánto quedaría para el crédito.",
      },
    ],
  },
  {
    id: "usado-ficha",
    nombre: "Un usado",
    rutas: ["/plataforma/ventas/*"],
    pasos: [
      {
        donde: ["Ver la foto en grande", "+ "],
        titulo: "Mira todas las fotos",
        texto: "Pulsa una foto para verla en grande.",
      },
      {
        donde: ["C:Agenda tu visita", "Ver mi visita", "Hacer una oferta"],
        si: "Hacer una oferta",
        titulo: "Visita y oferta",
        texto:
          "Agenda tu visita y, cuando te decidas, haz tu oferta desde aquí.",
      },
    ],
  },
  {
    id: "oferta",
    nombre: "Hacer una oferta",
    rutas: ["/plataforma/oferta/*"],
    pasos: [
      {
        donde: ["C:Tu oferta"],
        titulo: "Tu precio y tu plazo",
        texto:
          "Escribe cuánto ofreces y por cuántos días vale. Si nadie responde, vence sola.",
      },
      {
        donde: ["Simular mi crédito"],
        titulo: "Simula tu crédito",
        texto: "Calcula la cuota sin salir de la oferta.",
      },
      {
        donde: ["Continuar"],
        si: "C:Tu oferta",
        titulo: "Revisa antes de enviar",
        texto:
          "En el siguiente paso ves todo y confirmas. Todavía no es una compra.",
      },
    ],
  },
  {
    id: "mis-ofertas",
    nombre: "Mis ofertas",
    rutas: ["/plataforma/mis-ofertas"],
    pasos: [
      {
        donde: ["C:Mis compras en proyecto"],
        titulo: "Tus compras en proyecto",
        texto: "Las unidades que elegiste y cómo va cada una.",
      },
      {
        donde: ["#oferta"],
        titulo: "Tus ofertas por usados",
        texto:
          "El estado y la etapa de cada oferta. Si dice «Continuar», te toca a ti.",
      },
    ],
  },
  {
    id: "oferta-mia",
    nombre: "Una oferta",
    rutas: ["/plataforma/mis-ofertas/*"],
    pasos: [
      {
        donde: ["C:Compara"],
        titulo: "Compara las dos ofertas",
        texto:
          "Tu oferta y la contraoferta, lado a lado, con el mensaje del vendedor.",
      },
      {
        donde: ["#responder"],
        titulo: "Responde",
        texto:
          "Acepta, ofrece otro precio o retira tu oferta antes de que venza el plazo.",
      },
      {
        donde: ["C:Etapas de tu compra"],
        titulo: "En qué etapa vas",
        texto: "Los pasos hasta las escrituras y qué hace cada parte.",
      },
    ],
  },
  {
    id: "unidad",
    nombre: "Una unidad de proyecto",
    rutas: ["/plataforma/compra-proyecto/*"],
    pasos: [
      {
        donde: ["C:Responde la contraoferta"],
        titulo: "Responde a la constructora",
        texto: "Acepta la contraoferta, ofrece otro precio o retira tu oferta.",
      },
      {
        donde: ["C:Tu avance"],
        titulo: "Tu avance",
        texto: "De la oferta a la entrega: separación, contrato y cuotas.",
      },
    ],
  },
  {
    id: "vender",
    nombre: "Vender",
    rutas: ["/plataforma/vender"],
    pasos: [
      {
        donde: ["Publicar"],
        titulo: "Publica",
        texto: "Crea tu publicación con sus datos, documentos y fotos.",
      },
      {
        donde: ["Buscar inmuebles", "Filtrar por estado"],
        titulo: "Busca y filtra",
        texto: "Encuentra una publicación por nombre, ciudad o estado.",
      },
      {
        donde: ["Acciones de "],
        titulo: "Acciones de cada publicación",
        texto:
          "Mira su estado, pide una sesión de fotos, edítala o escríbele a tu asesor, según la etapa.",
      },
      {
        donde: ["Ver ofertas"],
        titulo: "Revisa las ofertas",
        texto: "Abre todas las ofertas que recibió y responde cada una.",
      },
    ],
  },
  {
    id: "publicar",
    nombre: "Publicar",
    rutas: ["/plataforma/publicar"],
    pasos: [
      {
        donde: ["Casa", "Oficina"],
        titulo: "Escribe los datos",
        texto:
          "La matrícula, el tipo, la ubicación y las características. Lo que diga (opcional) lo puedes dejar vacío.",
      },
      {
        donde: ["C:Lo que llevas"],
        titulo: "Lo que llevas",
        texto: "Qué partes ya terminaste y cuáles te faltan.",
      },
      {
        donde: ["Guardar borrador", "Continuar"],
        titulo: "Sigue cuando quieras",
        texto: "Guarda el borrador y termina después, sin perder nada.",
      },
    ],
  },
  {
    id: "publicar-proyecto",
    nombre: "Publicar proyecto",
    rutas: ["/plataforma/publicar/proyecto"],
    pasos: [
      {
        donde: ["#datos"],
        titulo: "Escribe los datos",
        texto:
          "El nombre, la constructora, la ubicación y la entrega. Lo que diga (opcional) lo puedes dejar vacío.",
      },
      {
        donde: ["C:Lo que llevas"],
        titulo: "Lo que llevas",
        texto: "Qué partes ya terminaste y cuáles te faltan.",
      },
      {
        donde: ["Guardar borrador", "Continuar"],
        titulo: "Sigue cuando quieras",
        texto: "Guarda el borrador y termina después, sin perder nada.",
      },
    ],
  },
  {
    id: "ajustes",
    nombre: "Corregir ajustes",
    rutas: ["/plataforma/publicar/ajustes/*"],
    pasos: [
      {
        donde: ["#ajustes"],
        titulo: "Qué debes corregir",
        texto:
          "Cada ajuste explica qué pasó. El botón te lleva al paso donde se corrige.",
      },
    ],
  },
  {
    id: "estado",
    nombre: "Estado de una publicación",
    rutas: ["/plataforma/vender/estado/*"],
    pasos: [
      {
        donde: ["C:Etapas"],
        titulo: "En qué etapa va",
        texto: "De los datos a la publicación. La validación es automática.",
      },
      {
        donde: ["C:Inmueble", "C:Proyecto"],
        titulo: "Lo que enviaste",
        texto: "Revisa tus datos. Mientras se valida, no se pueden cambiar.",
      },
    ],
  },
  {
    id: "contrato",
    nombre: "Firmar el contrato",
    rutas: ["/plataforma/vender/contrato/*"],
    pasos: [
      {
        donde: ["Ver documento"],
        titulo: "Lee el contrato",
        texto: "Ábrelo completo antes de firmar.",
      },
      {
        donde: ["Firmar y publicar"],
        titulo: "Firma y publica",
        texto:
          "Firmas de forma digital y tu publicación sale en la web de inmediato.",
      },
    ],
  },
  {
    id: "ofertas-recibidas",
    nombre: "Ofertas recibidas",
    rutas: ["/plataforma/vender/ofertas/*"],
    pasos: [
      {
        donde: ["#oferta"],
        titulo: "Cada oferta",
        texto:
          "Quién ofrece, cuánto, cómo paga y cuándo vence. «Continuar» la abre para responder.",
      },
      {
        donde: ["Contactar con un asesor"],
        titulo: "Pide ayuda",
        texto: "Tu asesor te acompaña a comparar y decidir.",
      },
    ],
  },
  {
    id: "oferta-recibida",
    nombre: "Una oferta recibida",
    rutas: ["/plataforma/vender/ofertas/*/*"],
    pasos: [
      {
        donde: ["#oferta-recibida"],
        titulo: "Revisa la oferta",
        texto:
          "El precio, la forma de pago, las escrituras y el mensaje del comprador.",
      },
      {
        donde: ["C:¿Qué quieres hacer?"],
        titulo: "Decide",
        texto: `Acepta, propón otro precio o rechaza. Puedes contraofertar hasta ${MAX_CONTRAOFERTAS} veces.`,
      },
      {
        donde: ["C:Etapa "],
        titulo: "Qué sigue",
        texto: "Los pasos de la venta y qué hace cada parte.",
      },
    ],
  },
  {
    id: "estadisticas",
    nombre: "Estadísticas",
    rutas: ["/plataforma/vender/estadisticas/*"],
    pasos: [
      {
        donde: ["C:Vistas por día"],
        titulo: "Cuántas personas la ven",
        texto:
          "Las vistas de cada día. También puedes ver los datos en una tabla.",
      },
      {
        donde: ["C:Del interés a la oferta"],
        titulo: "Del interés a la oferta",
        texto:
          "Cuántos la vieron, cuántos pidieron visita y cuántos ofertaron.",
      },
      {
        donde: ["C:Ofertas frente al precio"],
        titulo: "Las ofertas y tu precio",
        texto: "Compara lo que te ofrecen con lo que pides.",
      },
    ],
  },
  {
    id: "agenda",
    nombre: "Agenda",
    rutas: ["/plataforma/agenda"],
    pasos: [
      {
        donde: ["Día", "Hoy"],
        titulo: "Muévete por el calendario",
        texto: "Míralo por día, semana o mes, y vuelve a hoy con un clic.",
      },
      {
        donde: ["Qué visitas ver"],
        titulo: "Elige qué ver",
        texto: "Todas las visitas, solo las que haces o solo las que recibes.",
      },
      {
        donde: ["#solicitud"],
        titulo: "Responde las solicitudes",
        texto:
          "Acepta la visita o propón otra hora. Pulsa la tarjeta para ver el detalle.",
      },
    ],
  },
  {
    id: "visita",
    nombre: "Una visita",
    rutas: ["/plataforma/agenda/visitas/*"],
    pasos: [
      {
        donde: ["Agregar al calendario", "Cómo llegar"],
        titulo: "Prepárate",
        texto: "Guarda la cita en tu calendario y mira cómo llegar.",
      },
      {
        donde: ["C:¿Cambió algo?"],
        titulo: "Cambia o cancela",
        texto:
          "Pide otra hora o cancela. Avisa con tiempo para liberar el horario.",
      },
    ],
  },
  {
    id: "creditos",
    nombre: "Créditos",
    rutas: ["/plataforma/creditos"],
    pasos: [
      {
        donde: ["Nueva solicitud"],
        titulo: "Pide un crédito",
        texto:
          "Responde unas preguntas y sube tus documentos. Es gratis y sin compromiso.",
      },
      {
        donde: ["Todas", "Cerradas"],
        titulo: "Filtra tus solicitudes",
        texto:
          "Mira solo las que están en revisión, con correcciones o aprobadas.",
      },
      {
        donde: ["#acciones-solicitud"],
        titulo: "Sigue cada una",
        texto:
          "Abre el detalle para ver su avance, o desiste si ya no la necesitas.",
      },
      {
        donde: ["Conocer las opciones"],
        titulo: "Compara los tipos de crédito",
        texto: "Mira qué pide cada banco antes de solicitar.",
      },
    ],
  },
  {
    id: "credito",
    nombre: "Una solicitud de crédito",
    rutas: ["/plataforma/creditos/solicitud"],
    pasos: [
      {
        donde: ["C:Elige tu crédito"],
        titulo: "Elige tu crédito",
        texto:
          "Compara la cuota y la tasa de cada banco, y acepta la que prefieras.",
      },
      {
        donde: ["C:Estado de tu solicitud"],
        titulo: "En qué va",
        texto: "Los pasos de tu solicitud, desde el envío hasta la aceptación.",
      },
      {
        donde: ["C:¿Dudas con tu solicitud?"],
        titulo: "Pide ayuda",
        texto: "Tu asesor te explica las opciones.",
      },
    ],
  },
  {
    id: "seguros",
    nombre: "Seguros",
    rutas: ["/plataforma/proteccion"],
    pasos: [
      {
        donde: ["Nueva solicitud"],
        titulo: "Cotiza un seguro",
        texto: "De hogar, vida deudor o incendio y terremoto.",
      },
      {
        donde: ["Todas", "Cerradas"],
        titulo: "Filtra tus seguros",
        texto: "Separa lo que está en trámite de tus pólizas.",
      },
      {
        donde: ["#acciones-solicitud"],
        titulo: "Termina lo pendiente",
        texto: "Si falta algo, el botón te lleva a completarlo.",
      },
      {
        donde: ["Descargar póliza"],
        titulo: "Descarga tu póliza",
        texto: "Guárdala o compártela cuando la necesites.",
      },
    ],
  },
  {
    id: "seguro",
    nombre: "Una solicitud de seguro",
    rutas: ["/plataforma/proteccion/solicitud"],
    pasos: [
      {
        donde: ["C:Elige tu opción"],
        titulo: "Compara y elige",
        texto:
          "El precio, el deducible y lo que cubre cada aseguradora. Lee las condiciones antes de elegir.",
      },
      {
        donde: ["Escribir"],
        titulo: "Pregúntale a tu asesor",
        texto: "Escríbele si no sabes cuál te conviene.",
      },
    ],
  },
  {
    id: "notificaciones",
    nombre: "Notificaciones",
    rutas: ["/plataforma/notificaciones"],
    pasos: [
      {
        donde: ["Todas", "Sin leer"],
        titulo: "Lo nuevo primero",
        texto: "Mira todas o solo las que no has leído.",
      },
      {
        donde: ["#aviso"],
        titulo: "Abre cada aviso",
        texto: "Púlsalo para ir directo a lo que pasó.",
      },
      {
        donde: ["Marcar todo como leído"],
        titulo: "Ponte al día",
        texto: "Deja el contador en cero cuando ya revisaste todo.",
      },
    ],
  },
  {
    id: "perfil",
    nombre: "Mi perfil",
    rutas: ["/plataforma/perfil"],
    pasos: [
      {
        donde: ["C:Datos personales"],
        titulo: "Tus datos",
        texto:
          "Se usan en tus visitas, ofertas y créditos. Recuerda guardar los cambios.",
      },
      {
        donde: ["C:Contraseña y seguridad"],
        titulo: "Tu seguridad",
        texto: "Cambia tu contraseña y cierra las sesiones que no reconozcas.",
      },
      {
        donde: ["#avisos"],
        titulo: "Tus avisos",
        texto: "Elige qué te llega por correo y qué por WhatsApp.",
      },
    ],
  },
]

export function pantallaDe(pathname: string) {
  const aqui = pathname.replace(/\/$/, "").split("/")
  return PANTALLAS.find((p) =>
    p.rutas.some((ruta) => {
      const tramos = ruta.split("/")
      return (
        tramos.length === aqui.length &&
        tramos.every((t, i) => t === "*" || t === aqui[i])
      )
    })
  )
}

function leer(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]")
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export const recorridoVisto = (cuenta: string) => leer().includes(cuenta)

export function marcarRecorrido(cuenta: string) {
  if (recorridoVisto(cuenta)) return
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...leer(), cuenta]))
  } catch {}
}

function leerPantallas(): Record<string, string[]> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_PANTALLAS) ?? "{}")
    return v && typeof v === "object" ? v : {}
  } catch {
    return {}
  }
}

export const pantallaVista = (cuenta: string, id: string) =>
  leerPantallas()[cuenta]?.includes(id) ?? false

export function marcarPantalla(cuenta: string, id: string) {
  if (pantallaVista(cuenta, id)) return
  const todas = leerPantallas()
  try {
    localStorage.setItem(
      CLAVE_PANTALLAS,
      JSON.stringify({ ...todas, [cuenta]: [...(todas[cuenta] ?? []), id] })
    )
  } catch {}
}
