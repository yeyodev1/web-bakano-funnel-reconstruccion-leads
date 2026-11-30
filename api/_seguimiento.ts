import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Motor de los correos de seguimiento con Resend. Es el mismo archivo en los funnels de
 * automatizaciones y de web: si lo cambias en uno, cópialo al otro.
 *
 * No hay base de datos. La secuencia se programa en Resend (`scheduled_at`, hasta 30 días) y
 * los ids viajan en un token firmado:
 *   - cada correo lleva en su link de baja los ids de los que vienen DESPUÉS (por eso se
 *     programan del último al primero) y ese link los cancela;
 *   - el navegador guarda el token de toda la secuencia y lo devuelve cuando el lead termina
 *     el formulario o agenda, para cancelar lo que ya no aplica.
 * shortcut: si el lead termina o agenda desde otro dispositivo, la secuencia sigue (los
 * correos dicen "si ya lo hiciste, ignora este correo"); si hace falta, guardar los ids por
 * correo en una base y cancelar desde ahí.
 */

const KEY = process.env.RESEND_API_KEY ?? ''
const DE = 'Bakano <hola@bakano.ec>'
/** Las respuestas de los leads le llegan a Denisse (decisión de Dirección, 2026-11-30). */
const RESPONDER_A = 'dquimi@bakano.ec'
const ROSA = '#e6285c'
const OSCURO = '#191423'

/** Firma con un derivado de la key de Resend: sin la key nadie puede cancelar correos ajenos. */
const SECRETO = createHash('sha256').update(`seguimiento:${KEY}`).digest()

export interface Correo {
  /** Va en el tag `correo` de Resend y en `utm_content`: con eso se mide cada correo. */
  clave: string
  asunto: string
  /** null = se envía ya. */
  cuando: Date | null
  html: (baja: string) => string
}

export function firmar(ids: string[]): string {
  const datos = Buffer.from(JSON.stringify(ids)).toString('base64url')
  const firma = createHmac('sha256', SECRETO).update(datos).digest('base64url')
  return `${datos}.${firma}`
}

/** Ids de un token válido; cualquier cosa rara o manipulada devuelve []. */
export function leer(token: unknown): string[] {
  if (typeof token !== 'string' || !KEY) return []
  const [datos, firma] = token.split('.')
  if (!datos || !firma) return []
  const esperada = createHmac('sha256', SECRETO).update(datos).digest()
  const recibida = Buffer.from(firma, 'base64url')
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return []
  try {
    const ids: unknown = JSON.parse(Buffer.from(datos, 'base64url').toString())
    return Array.isArray(ids)
      ? ids.filter((x) => typeof x === 'string' && /^[\w-]{8,64}$/.test(x))
      : []
  } catch {
    return []
  }
}

async function resend(ruta: string, init: RequestInit, intento = 0): Promise<Response> {
  const r = await fetch(`https://api.resend.com${ruta}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  // La cuenta la comparte Metrics: si choca con su límite por segundo, espera y reintenta.
  if (r.status === 429 && intento < 2) {
    await new Promise((s) => setTimeout(s, 1000 * (intento + 1)))
    return resend(ruta, init, intento + 1)
  }
  return r
}

export async function cancelar(ids: string[]): Promise<void> {
  // Uno por uno para no chocar con el límite por segundo que se comparte con Metrics.
  // Los que ya salieron devuelven error: no importa, se ignora.
  for (const id of ids) await resend(`/emails/${id}/cancel`, { method: 'POST' }).catch(() => null)
}

/**
 * Programa la secuencia y devuelve el token con todos sus ids, o '' si no se programó
 * (sin key, sin correo, ya programada a ese correo en las últimas 24 h, o Resend falló).
 * Nunca lanza: el seguimiento no puede tumbar la captura del lead.
 */
export async function programar(o: {
  para: string
  sitio: string
  secuencia: string
  correos: Correo[]
  tags: Record<string, string>
}): Promise<string> {
  const para = o.para.trim().toLowerCase()
  if (!KEY || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(para) || !o.correos.length) return ''
  // Misma secuencia al mismo correo dentro de 24 h → Resend responde 409 y no se duplica.
  const llave = createHash('sha256').update(`${o.secuencia}:${para}`).digest('hex').slice(0, 40)
  const ids: string[] = []
  try {
    for (const c of [...o.correos].reverse()) {
      const baja = `${o.sitio}/api/baja?t=${firmar(ids)}`
      const r = await resend('/emails', {
        method: 'POST',
        headers: { 'Idempotency-Key': `${llave}-${c.clave}` },
        body: JSON.stringify({
          from: DE,
          to: [para],
          reply_to: RESPONDER_A,
          subject: c.asunto,
          html: c.html(baja),
          ...(c.cuando ? { scheduled_at: c.cuando.toISOString() } : {}),
          headers: {
            'List-Unsubscribe': `<${baja}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
          tags: Object.entries({ ...o.tags, secuencia: o.secuencia, correo: c.clave }).map(
            ([name, value]) => ({ name, value: value.replace(/[^\w-]/g, '-') || 'na' }),
          ),
        }),
      })
      if (!r.ok) {
        if (r.status !== 409)
          console.error('Resend rechazó', o.secuencia, c.clave, r.status, await r.text())
        await cancelar(ids) // sin el primer correo, los siguientes no tienen sentido
        return ''
      }
      ids.unshift(((await r.json()) as { id: string }).id)
    }
    return firmar(ids)
  } catch (e) {
    console.error('Resend no respondió:', e)
    await cancelar(ids)
    return ''
  }
}

const HORA_EC = 5 * 3600e3 // Ecuador es UTC-5 todo el año

/** Dentro de `n` días a las 9:00 de Ecuador. */
export function dia(n: number): Date {
  const ec = new Date(Date.now() - HORA_EC)
  ec.setUTCDate(ec.getUTCDate() + n)
  ec.setUTCHours(9, 0, 0, 0)
  return new Date(ec.getTime() + HORA_EC)
}

export const enHoras = (h: number) => new Date(Date.now() + h * 3600e3)

export const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

/**
 * Solo el primer nombre, y solo si parece un nombre. Cualquiera puede mandar el formulario
 * con cualquier correo: así nadie usa nuestros correos para hacer llegar un texto suyo.
 */
export function primerNombre(nombre: string): string {
  const n = nombre.trim().split(/\s+/)[0] ?? ''
  return /^[\p{L}'-]{2,20}$/u.test(n) ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ''
}

export function conUtm(url: string, campana: string, contenido: string): string {
  const u = new URL(url)
  u.searchParams.set('utm_source', 'email')
  u.searchParams.set('utm_medium', 'seguimiento')
  u.searchParams.set('utm_campaign', campana)
  u.searchParams.set('utm_content', contenido)
  return u.toString()
}

/** WhatsApp no acepta UTM: la referencia del correo va al final del mensaje prellenado. */
export const whatsapp = (numero: string, texto: string, clave: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(`${texto}\n\nRef: email-${clave}`)}`

const boton = (texto: string, url: string, principal = true) =>
  `<a href="${esc(url)}" style="display:inline-block;padding:14px 26px;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:16px;text-decoration:none;${
    principal
      ? `background:${ROSA};color:#ffffff;`
      : `background:#ffffff;color:${OSCURO};border:1px solid #d9d6e0;`
  }">${esc(texto)}</a>`

/**
 * Plantilla única: una idea, un botón. Tablas y estilos en línea porque Gmail y Outlook
 * ignoran casi todo el CSS moderno. `cuerpo` es HTML ya escapado por quien lo arma.
 */
export function plantilla(o: {
  previa: string
  cuerpo: string
  boton?: { texto: string; url: string }
  secundario?: { texto: string; url: string }
  nota?: string
  motivo: string
  baja: string
}): string {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title></title></head>
<body style="margin:0;padding:0;background:#f5f3ef;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.previa)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;">
<tr><td style="padding:28px 28px 0;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:800;letter-spacing:1px;color:${OSCURO};">BAKANO<span style="color:${ROSA};">.</span></td></tr>
<tr><td style="padding:20px 28px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${OSCURO};">${o.cuerpo}</td></tr>
${o.boton ? `<tr><td style="padding:12px 28px 4px;">${boton(o.boton.texto, o.boton.url)}</td></tr>` : ''}
${o.secundario ? `<tr><td style="padding:12px 28px 4px;">${boton(o.secundario.texto, o.secundario.url, false)}</td></tr>` : ''}
${o.nota ? `<tr><td style="padding:16px 28px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#6b6578;">${o.nota}</td></tr>` : ''}
<tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${OSCURO};">Equipo Bakano</td></tr>
</table>
<p style="max-width:560px;margin:16px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#8a8496;">
Bakano · Guayaquil, Ecuador. ${esc(o.motivo)} Si respondes este correo, te contesta una persona del equipo.<br>
<a href="${esc(o.baja)}" style="color:#8a8496;">No quiero recibir más correos de seguimiento</a></p>
</td></tr></table></body></html>`
}
