import {
  conUtm,
  dia,
  enHoras,
  esc,
  plantilla,
  primerNombre,
  whatsapp,
  type Correo,
} from './_seguimiento.js'

/**
 * Correos de seguimiento de web.bakano.ec. El contenido sale de `src/data/reconstruccion.ts`
 * (anuncios de diciembre y casos contados en los reels): no inventar cifras ni plazos. Ese
 * archivo importa imágenes y no se puede usar desde el servidor, por eso va copiado aquí.
 */

export const SITIO = 'https://web.bakano.ec'
/** Mismo número que `WHATSAPP` de src/data/reconstruccion.ts. */
const WHATSAPP = '593978629445'
const MOTIVO = 'Recibes este correo porque dejaste tus datos en web.bakano.ec.'
/** La tienda se promete "antes del 24 de diciembre": después de esto ese correo ya no tiene sentido. */
const FIN_NAVIDAD = new Date('2026-12-24T05:00:00Z') // 24-dic 00:00 en Ecuador

const hola = (nombre: string) => `Hola${nombre ? ` ${esc(nombre)}` : ''}:`
const p = (t: string) => `<p style="margin:0 0 16px;">${t}</p>`
const lista = (items: string[]) =>
  `<ul style="margin:0 0 16px;padding-left:20px;">${items.map((i) => `<li style="margin:0 0 6px;">${i}</li>`).join('')}</ul>`
const yaHablaste = 'Si ya hablaste con nosotros por WhatsApp, ignora este correo.'

const PLAN = {
  tienda: {
    nombre: 'tu tienda en línea de Navidad de $500',
    whatsapp: 'la tienda de Navidad de $500',
    incluye: [
      'Menú o catálogo que tú mismo actualizas',
      'Pagos en línea con PayPhone',
      'Pedidos y delivery',
      'Rápida en el celular: compra en un solo clic',
      'Lista para Google y ChatGPT (SEO + GEO)',
      'Lista antes del 24 de diciembre',
    ],
  },
  web: {
    nombre: 'tu web o sistema a medida',
    whatsapp: 'un proyecto a medida',
    incluye: [
      'Hecha desde cero, nada de plantillas',
      'Pagos en línea y delivery por kilometraje',
      'Contratos digitales',
      'Aplicaciones internas conectadas al SRI',
    ],
  },
} as const

type Interes = keyof typeof PLAN
export const tieneSecuencia = (interes: string): interes is Interes => interes in PLAN

/** Separó cupo: confirmación ya y 3 seguimientos que empujan a escribir por WhatsApp. */
export function lead(d: Record<string, string>, interes: Interes): Correo[] {
  const n = primerNombre(d.nombre)
  const plan = PLAN[interes]
  const campana = `web-${interes}`
  const wa = (clave: string) =>
    whatsapp(
      WHATSAPP,
      `Hola, soy ${n || 'cliente'}. Separé mi cupo para ${plan.whatsapp} en web.bakano.ec`,
      clave,
    )
  const esTienda = interes === 'tienda'

  const correos: Correo[] = [
    {
      clave: 'e0-confirmacion',
      cuando: null,
      asunto: esTienda
        ? `${n ? `${n}, tu` : 'Tu'} cupo de Navidad quedó separado`
        : `${n ? `${n}, recibimos` : 'Recibimos'} tu proyecto`,
      html: (baja) =>
        plantilla({
          previa: 'Te escribimos por WhatsApp hoy mismo.',
          cuerpo:
            p(hola(n)) +
            p(`Recibimos tus datos para <strong>${plan.nombre}</strong>. Esto es lo que sigue:`) +
            lista(
              esTienda
                ? [
                    '<strong>Hoy:</strong> te escribimos por WhatsApp para entender tu negocio y lo que necesitas vender.',
                    '<strong>Después:</strong> armamos tu tienda con menú o catálogo, pagos en línea y delivery.',
                    '<strong>Antes del 24 de diciembre:</strong> tu tienda está vendiendo.',
                  ]
                : [
                    '<strong>Hoy:</strong> te escribimos por WhatsApp para agendar una llamada.',
                    '<strong>En la llamada:</strong> nos cuentas qué necesitas y te damos la cotización.',
                  ],
            ) +
            p('¿No quieres esperar? Escríbenos tú primero.'),
          boton: { texto: 'Adelantarme por WhatsApp', url: wa('e0-confirmacion') },
          motivo: MOTIVO,
          baja,
        }),
    },
    {
      clave: 'e1-caso',
      cuando: dia(1),
      asunto: 'Les habían cobrado $2,000 por una tienda que no estaba a la altura',
      html: (baja) =>
        plantilla({
          previa: 'Lo que pasó con Nicole Pastry Arts y Dogtown Organics.',
          cuerpo:
            p(hola(n)) +
            p(
              'A <strong>Nicole Pastry Arts</strong> otra empresa le había cobrado $2,000 por una tienda que no estaba a la altura. Hoy tienen una tienda completa: el cliente entra, elige su cake, paga, reserva y lo retira o lo recibe en casa. Todo sin escribir por WhatsApp.',
            ) +
            p(
              '<strong>Dogtown Organics</strong> pasó de un mensaje de Instagram a facturar al día siguiente: nos dio los accesos esa misma noche y al otro día ya estaba vendiendo.',
            ) +
            p(
              `Míralas tú mismo: <a href="${conUtm('https://nicole.com.ec/', campana, 'e1-caso')}" style="color:#e6285c;">nicole.com.ec</a> y <a href="${conUtm('https://dogtownorganics.com/', campana, 'e1-caso')}" style="color:#e6285c;">dogtownorganics.com</a>.`,
            ),
          boton: { texto: 'Quiero la mía, escribir por WhatsApp', url: wa('e1-caso') },
          nota: yaHablaste,
          motivo: MOTIVO,
          baja,
        }),
    },
    {
      clave: 'e2-incluye',
      cuando: dia(3),
      asunto: esTienda ? 'Qué incluye tu tienda de $500' : 'Qué podemos construir para tu negocio',
      html: (baja) =>
        plantilla({
          previa: 'Nada de plantillas: hecha para tu negocio.',
          cuerpo:
            p(hola(n)) +
            p(
              esTienda
                ? 'Esto es lo que incluye tu tienda de Navidad:'
                : 'Algunas cosas que hacemos a medida:',
            ) +
            lista(plan.incluye.map(esc)) +
            p(
              'Una plantilla carga lento, se ve igual a mil páginas más y se rompe cada vez que actualizas algo. Tu negocio no es igual a ningún otro.',
            ),
          boton: { texto: 'Hablar por WhatsApp', url: wa('e2-incluye') },
          nota: yaHablaste,
          motivo: MOTIVO,
          baja,
        }),
    },
    {
      clave: 'e3-cierre',
      cuando: dia(6),
      asunto: esTienda
        ? 'Son solo 10 cupos para tenerla antes del 24'
        : `${n ? `${n}, ¿seguimos` : '¿Seguimos'} con tu proyecto?`,
      html: (baja) =>
        plantilla({
          previa: 'Es el último correo que te enviamos sobre esto.',
          cuerpo:
            p(hola(n)) +
            (esTienda
              ? p(
                  'Para tener tu tienda vendiendo antes del 24 de diciembre solo abrimos <strong>10 cupos</strong>. En diciembre el WhatsApp no para: cada mensaje que respondes tarde es un pedido que se va a otro lado.',
                )
              : p('Te escribimos por última vez sobre tu proyecto a medida.')) +
            p(
              'Si sigue en tus planes, escríbenos y lo arrancamos. Si no es el momento, responde este correo y cuéntanos qué te frena.',
            ),
          boton: { texto: 'Escribir por WhatsApp', url: wa('e3-cierre') },
          nota: yaHablaste,
          motivo: MOTIVO,
          baja,
        }),
    },
  ]
  // Después del 24 ya no hay tienda de Navidad que prometer.
  return esTienda ? correos.filter((c) => !c.cuando || c.cuando < FIN_NAVIDAD) : correos
}

/** Dejó sus datos y no separó el cupo. Sin WhatsApp: el número solo sale tras el formulario. */
export function parcial(d: Record<string, string>): Correo[] {
  const n = primerNombre(d.nombre)
  const interes = tieneSecuencia(d.interes) ? d.interes : 'tienda'
  const volver = (clave: string) => conUtm(`${SITIO}/?cupo=${interes}`, 'web-parcial', clave)
  const yaSeparaste = 'Si ya separaste tu cupo, ignora este correo.'
  const correos: Correo[] = [
    {
      clave: 'p1-falta',
      cuando: enHoras(1),
      asunto: `${n ? `${n}, tu` : 'Tu'} cupo todavía no está separado`,
      html: (baja) =>
        plantilla({
          previa: 'Te falta un paso. Toma menos de un minuto.',
          cuerpo:
            p(hola(n)) +
            p(
              `Empezaste a separar tu cupo para <strong>${PLAN[interes].nombre}</strong>, pero no terminaste.`,
            ) +
            p(
              'Te falta un paso y toma menos de un minuto. Apenas lo envíes, te escribimos por WhatsApp.',
            ),
          boton: { texto: 'Separar mi cupo', url: volver('p1-falta') },
          nota: yaSeparaste,
          motivo: MOTIVO,
          baja,
        }),
    },
    {
      clave: 'p2-recordatorio',
      cuando: dia(1),
      asunto: interes === 'tienda' ? 'Son solo 10 cupos de Navidad' : 'Tu proyecto quedó a medias',
      html: (baja) =>
        plantilla({
          previa: 'Termina de separar tu cupo.',
          cuerpo:
            p(hola(n)) +
            (interes === 'tienda'
              ? p(
                  'Para tener tu tienda vendiendo antes del 24 de diciembre solo abrimos <strong>10 cupos</strong>, y el tuyo todavía no está separado.',
                )
              : p('Tus datos para el proyecto a medida quedaron a medias.')) +
            p('Termínalo y te escribimos por WhatsApp.'),
          boton: { texto: 'Separar mi cupo', url: volver('p2-recordatorio') },
          nota: yaSeparaste,
          motivo: MOTIVO,
          baja,
        }),
    },
  ]
  return interes === 'tienda' ? correos.filter((c) => !c.cuando || c.cuando < FIN_NAVIDAD) : correos
}
