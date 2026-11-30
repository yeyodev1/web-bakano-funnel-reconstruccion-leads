import courierbox from '@/assets/portfolio/courierbox.png'
import yeyodev from '@/assets/portfolio/yeyodev.png'
import bakano from '@/assets/portfolio/bakano.png'
import andersson from '@/assets/portfolio/andersson.png'
import sorbito from '@/assets/portfolio/sorbito.png'
import teque from '@/assets/portfolio/teque.png'
import boloncity from '@/assets/portfolio/boloncity.png'
import dogtown from '@/assets/portfolio/dogtown.png'
import nicole from '@/assets/portfolio/nicole.png'

/** `web` es el proyecto a medida (anuncio "Web a medida"): se cotiza en la llamada. */
export type PlanId = 'tienda' | 'web'

export interface Plan {
  id: PlanId
  icono: string
  nombre: string
  /** null = se cotiza en la llamada. */
  precio: number | null
  incluye: string[]
}

/** Lo que dicen los anuncios de diciembre 2026 (contenido/anuncios-diciembre). No inflarlo. */
/** WhatsApp de Bakano conectado al CRM (097 862 9445), el mismo del header y footer. */
export const WHATSAPP = '593978629445'

export const OFERTA = {
  cupos: 10,
  fecha: 'antes del 24 de diciembre',
  negocios: '+150',
}

/** Inversión mínima que el lead de tienda confirma al enviar: el precio de Navidad. */
export const INVERSION_MINIMA = 500

/**
 * Clientes que ya se arriesgaron, contados en los reels de @yeyo.dev.
 * Todo lo que dice cada caso sale del audio del video: no agregar cifras que no estén ahí.
 */
export const casos = [
  {
    code: 'DeST9nlTGWl',
    img: dogtown,
    nombre: 'Dogtown Organics',
    rubro: 'Comida natural para mascotas',
    url: 'https://dogtownorganics.com/',
    stat: '<24h',
    statLabel: 'de un mensaje de Instagram a facturar',
    titulo: 'De un mensaje de Instagram a facturar al día siguiente',
    texto:
      'La dueña buscaba proveedor de cajas en sus historias. Le escribimos ofreciéndole una tienda en línea, nos dijo que sí y nos dio los accesos esa misma noche. Al día siguiente ya estaba vendiendo.',
  },
  {
    code: 'DeXuA2NzhvI',
    img: nicole,
    nombre: 'Nicole Pastry Arts',
    rubro: 'Pastelería de autor · Guayaquil',
    url: 'https://nicole.com.ec/',
    stat: '$2,000',
    statLabel: 'les cobró otra empresa por su tienda anterior',
    titulo: 'Les habían cobrado $2,000 por una tienda que no estaba a la altura',
    texto:
      'Hoy tienen una tienda completa: el cliente entra, elige su cake, paga, reserva y lo retira o lo recibe en casa. Todo sin escribir por WhatsApp.',
  },
]

export const trabajos = [
  {
    img: dogtown,
    nombre: 'Dogtown Organics',
    rubro: 'Ecommerce · comida para mascotas',
    url: 'https://dogtownorganics.com/',
  },
  {
    img: nicole,
    nombre: 'Nicole Pastry Arts',
    rubro: 'Ecommerce · pastelería de autor',
    url: 'https://nicole.com.ec/',
  },
  {
    img: boloncity,
    nombre: 'Bolón City',
    rubro: 'Restaurante · pedidos online',
    url: 'https://boloncity.com/',
  },
  {
    img: courierbox,
    nombre: 'Courier Box',
    rubro: 'Logística · courier internacional',
    url: 'https://courierboxlogistics.com/',
  },
  {
    img: teque,
    nombre: 'Teque Cruncheese',
    rubro: 'Food · marca de producto',
    url: 'https://tequecruncheese.com/',
  },
  {
    img: sorbito,
    nombre: 'Sorbito de Verdad',
    rubro: 'Ecommerce · sorbetes',
    url: 'https://sorbitodeverdad.com/',
  },
  {
    img: andersson,
    nombre: 'Andersson Boscán',
    rubro: 'Marca personal · periodismo',
    url: 'https://anderssonboscan.ec/',
  },
  { img: yeyodev, nombre: 'yeyo.dev', rubro: 'Portafolio · desarrollo', url: 'https://yeyo.dev/' },
  {
    img: bakano,
    nombre: 'Bakano',
    rubro: 'Agencia · sitio corporativo',
    url: 'https://bakano.ec/',
  },
]

export const planes: Plan[] = [
  {
    id: 'tienda',
    icono: 'fa-cart-shopping',
    nombre: 'Tienda en línea de Navidad',
    precio: 500,
    incluye: [
      'Menú o catálogo que tú mismo actualizas',
      'Pagos en línea con PayPhone',
      'Pedidos y delivery',
      'Rápida en el celular: compra en un solo clic',
      'Lista para Google y ChatGPT (SEO + GEO)',
      'Lista antes del 24 de diciembre',
    ],
  },
  {
    id: 'web',
    icono: 'fa-code',
    nombre: 'Web o sistema a medida',
    precio: null,
    incluye: [
      'Hecha desde cero, nada de plantillas',
      'Pagos en línea y delivery por kilometraje',
      'Contratos digitales',
      'Aplicaciones internas conectadas al SRI',
    ],
  },
]

/** Lo que pierde un negocio sin una web que venda. Sale del audio de los anuncios. */
export const dolores = [
  {
    icono: 'fa-comment-slash',
    fecha: 'Pedidos perdidos',
    titulo: 'No contestaste a tiempo',
    texto:
      'En diciembre el WhatsApp no para. Cada mensaje que respondes tarde es un pedido que se va a otro lado.',
  },
  {
    icono: 'fa-magnifying-glass',
    fecha: 'Clientes perdidos',
    titulo: 'Te buscan y no apareces',
    texto:
      'Si tu cliente te busca en Google y no apareces, le compra a tu competencia. Esta Navidad todos compran desde el celular.',
  },
  {
    icono: 'fa-clone',
    fecha: 'Ventas perdidas',
    titulo: 'Una plantilla no vende',
    texto:
      'Carga lento, se ve igual a mil páginas más y se rompe cada vez que actualizas algo. Tu negocio no es igual a ningún otro.',
  },
  {
    icono: 'fa-bolt',
    fecha: 'La solución',
    titulo: 'Una web que vende sola',
    texto:
      'Menú o catálogo, pagos en línea y delivery. El cliente entra, elige, paga y listo, aunque tú estés ocupado atendiendo.',
  },
]

export const etiquetaPlan = (p: string) =>
  p === 'tienda' ? 'Tienda en linea Navidad' : p === 'web' ? 'Web a medida (cotizar)' : 'Sin elegir'

export const valorPlan = (p: string) => (p === 'tienda' ? '500' : '0')
